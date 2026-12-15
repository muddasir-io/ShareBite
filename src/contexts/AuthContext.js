import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '../lib/supabase';
import { getUserById, invalidateProfileCache } from '../database/database';
import { clearAllCache } from '../utils/cache';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isGuest, setIsGuest] = useState(false);

  const loadProfile = useCallback(async (authUser) => {
    if (!authUser?.id) {
      setUser(null);
      return null;
    }

    const meta = authUser.user_metadata || {};
    const profilePayload = {
      id: authUser.id,
      full_name: meta.full_name || authUser.email?.split('@')[0] || 'ShareBite Member',
      email: authUser.email || meta.email || null,
      phone: meta.phone || null,
      account_type: meta.account_type || 'buyer',
    };

    const { error: profileError } = await supabase
      .from('profiles')
      .upsert(profilePayload, { onConflict: 'id' });

    if (profileError) throw profileError;

    const profile = await getUserById(authUser.id);
    if (!profile) throw new Error('Your account was authenticated, but your ShareBite profile could not be loaded.');
    setUser(profile);
    setIsGuest(false);
    await AsyncStorage.removeItem('guestMode');
    return profile;
  }, []);

  useEffect(() => {
    let mounted = true;

    const restore = async () => {
      try {
        const [{ data }, guestMode] = await Promise.all([
          supabase.auth.getSession(),
          AsyncStorage.getItem('guestMode'),
        ]);
        if (!mounted) return;
        if (data.session?.user) {
          await loadProfile(data.session.user);
        } else if (guestMode === 'true') {
          setIsGuest(true);
        }
      } catch (error) {
        console.error('Unable to restore ShareBite session:', error.message);
      } finally {
        if (mounted) setIsLoading(false);
      }
    };

    restore();

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;
      if (session?.user) {
        // Defer profile I/O until after the Supabase auth callback completes.
        Promise.resolve()
          .then(() => loadProfile(session.user))
          .catch((error) => console.error('Profile load failed:', error.message));
      } else {
        setUser(null);
      }
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, [loadProfile]);

  // Existing accounts sign in with email + password. OTP is required only at signup.
  async function login(email, password) {
    const normalizedEmail = String(email || '').trim().toLowerCase();
    if (!normalizedEmail) throw new Error('Enter your email address.');
    if (!password) throw new Error('Enter your password.');

    const { data, error } = await supabase.auth.signInWithPassword({
      email: normalizedEmail,
      password,
    });
    if (error) throw error;
    if (!data.user) throw new Error('Login did not return an account. Please try again.');

    await loadProfile(data.user);
    return data.user;
  }

  // Create the account with a password. Supabase sends the signup confirmation OTP by email.
  async function signup(fullName, email, password, role = 'buyer') {
    const normalizedEmail = String(email || '').trim().toLowerCase();
    const normalizedName = String(fullName || '').trim();
    if (!normalizedName) throw new Error('Enter your full name.');
    if (!normalizedEmail) throw new Error('Enter your email address.');
    if (!password || password.length < 6) throw new Error('Password must be at least 6 characters.');

    const { data, error } = await supabase.auth.signUp({
      email: normalizedEmail,
      password,
      options: {
        data: {
          full_name: normalizedName,
          email: normalizedEmail,
          account_type: role,
        },
      },
    });

    if (error) throw error;
    if (!data.user) throw new Error('ShareBite could not start your registration. Please try again.');
    return { email: normalizedEmail, mode: 'signup' };
  }

  async function verifyEmail(email, token) {
    const normalizedEmail = String(email || '').trim().toLowerCase();
    const { data, error } = await supabase.auth.verifyOtp({
      email: normalizedEmail,
      token: String(token || '').trim(),
      type: 'signup',
    });
    if (error) throw error;
    if (!data.user) throw new Error('Email verification did not return an account. Please request a new code.');
    await loadProfile(data.user);
    return data.user;
  }

  async function resendEmailOtp(email) {
    const normalizedEmail = String(email || '').trim().toLowerCase();
    const { error } = await supabase.auth.resend({
      type: 'signup',
      email: normalizedEmail,
    });
    if (error) throw error;
  }

  async function requestPasswordReset(email) {
    const normalizedEmail = String(email || '').trim().toLowerCase();
    if (!normalizedEmail) throw new Error('Enter your email address.');
    const { error } = await supabase.auth.resetPasswordForEmail(normalizedEmail);
    if (error) throw error;
    return normalizedEmail;
  }

  async function verifyRecoveryOtp(email, token) {
    const normalizedEmail = String(email || '').trim().toLowerCase();
    const { data, error } = await supabase.auth.verifyOtp({
      email: normalizedEmail,
      token: String(token || '').trim(),
      type: 'recovery',
    });
    if (error) throw error;
    if (!data.user) throw new Error('Verification did not return an account. Please request a new code.');
    await loadProfile(data.user);
    return data.user;
  }

  async function updatePassword(newPassword) {
    if (!newPassword || newPassword.length < 6) {
      throw new Error('Password must be at least 6 characters.');
    }
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) throw error;
  }

  async function continueAsGuest() {
    setIsGuest(true);
    await AsyncStorage.setItem('guestMode', 'true');
  }

  async function logout() {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    await AsyncStorage.removeItem('guestMode');
    clearAllCache();
    setUser(null);
    setIsGuest(false);
  }

  async function refreshUser() {
    if (!user?.id) return null;
    invalidateProfileCache(user.id);
    const refreshed = await getUserById(user.id, { forceRefresh: true });
    setUser(refreshed);
    return refreshed;
  }

  function setOptimisticUser(updater) {
    setUser((prev) => (typeof updater === 'function' ? updater(prev) : updater));
  }

  return (
    <AuthContext.Provider value={{
      user,
      isLoading,
      isGuest,
      isAuthenticated: !!user,
      login,
      signup,
      verifyEmail,
      resendEmailOtp,
      requestPasswordReset,
      verifyRecoveryOtp,
      updatePassword,
      continueAsGuest,
      logout,
      refreshUser,
      setOptimisticUser,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
