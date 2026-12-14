import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, KeyboardAvoidingView, Platform, TouchableOpacity } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Spacing } from '../../constants/theme';
import Button from '../../components/Button';
import Input from '../../components/Input';
import BrandLogo from '../../components/BrandLogo';
import { useAuth } from '../../contexts/AuthContext';
import { Ionicons } from '@expo/vector-icons';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { requestPasswordReset, verifyRecoveryOtp, updatePassword } = useAuth();

  const [step, setStep] = useState('email'); // 'email' | 'otp' | 'reset'
  const [email, setEmail] = useState(params.email ? String(params.email) : '');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [errors, setErrors] = useState({});

  const handleSendCode = async () => {
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail) {
      setErrors({ email: 'Email address is required' });
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(normalizedEmail)) {
      setErrors({ email: 'Enter a valid email address' });
      return;
    }
    setErrors({});
    setLoading(true);
    try {
      await requestPasswordReset(normalizedEmail);
      setEmail(normalizedEmail);
      setStep('otp');
      Alert.alert('Verification code sent', `Check ${normalizedEmail} for your password reset verification code.`);
    } catch (err) {
      Alert.alert('Could not send code', err.message || 'Please check your email and try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setResending(true);
    try {
      await requestPasswordReset(email);
      setCode('');
      Alert.alert('New code sent', `A new verification code has been sent to ${email}.`);
    } catch (err) {
      Alert.alert('Could not resend code', err.message || 'Please wait a moment and try again.');
    } finally {
      setResending(false);
    }
  };

  const handleVerifyCode = async () => {
    const token = code.trim();
    if (!/^\d{6,8}$/.test(token)) {
      setErrors({ code: 'Enter the 6-digit verification code from your email' });
      return;
    }
    setErrors({});
    setLoading(true);
    try {
      await verifyRecoveryOtp(email, token);
      setStep('reset');
    } catch (err) {
      Alert.alert('Verification failed', err.message || 'Invalid or expired code. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async () => {
    const nextErrors = {};
    if (!newPassword || newPassword.length < 6) nextErrors.newPassword = 'Use at least 6 characters';
    if (newPassword !== confirmPassword) nextErrors.confirmPassword = 'Passwords do not match';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setLoading(true);
    try {
      await updatePassword(newPassword);
      Alert.alert('Password updated', 'Your password has been changed successfully.', [
        { text: 'Continue', onPress: () => router.replace('/(tabs)/home') },
      ]);
    } catch (err) {
      Alert.alert('Could not update password', err.message || 'Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.topBar}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color={Colors.ink} />
          </TouchableOpacity>
        </View>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <View style={styles.header}>
            <BrandLogo size={84} style={styles.logo} />
            <Text style={styles.title}>
              {step === 'email' && 'Forgot password?'}
              {step === 'otp' && 'Enter verification code'}
              {step === 'reset' && 'Set new password'}
            </Text>
            <Text style={styles.subtitle}>
              {step === 'email' && 'Enter your account email and we will send you a verification code to reset your password.'}
              {step === 'otp' && `We sent a verification code to ${email}. Enter it below to continue.`}
              {step === 'reset' && 'Create a new password for your ShareBite account.'}
            </Text>
          </View>

          {step === 'email' && (
            <View style={styles.form}>
              <Input
                label="Email address"
                placeholder="you@example.com"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                icon="mail-outline"
                error={errors.email}
              />
              <Button title="Send verification code" onPress={handleSendCode} loading={loading} />
            </View>
          )}

          {step === 'otp' && (
            <View style={styles.form}>
              <Input
                label="Verification code"
                placeholder="123456"
                value={code}
                onChangeText={(value) => setCode(value.replace(/\D/g, '').slice(0, 8))}
                keyboardType="number-pad"
                icon="key-outline"
                error={errors.code}
              />
              <Button title="Verify code" onPress={handleVerifyCode} loading={loading} />
              <View style={{ height: Spacing.sm }} />
              <Button title="Resend verification code" variant="text" onPress={handleResend} loading={resending} />
              <Button title="Use a different email" variant="text" onPress={() => { setStep('email'); setCode(''); setErrors({}); }} />
            </View>
          )}

          {step === 'reset' && (
            <View style={styles.form}>
              <Input
                label="New password"
                placeholder="At least 6 characters"
                value={newPassword}
                onChangeText={setNewPassword}
                secureTextEntry
                icon="lock-closed-outline"
                error={errors.newPassword}
              />
              <Input
                label="Confirm new password"
                placeholder="Re-enter your password"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry
                icon="lock-closed-outline"
                error={errors.confirmPassword}
              />
              <Button title="Reset password" onPress={handleResetPassword} loading={loading} />
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  topBar: { paddingHorizontal: Spacing.base, paddingTop: Spacing.xs },
  backBtn: { width: 40, height: 40, justifyContent: 'center' },
  scroll: { padding: Spacing.lg, flexGrow: 1 },
  header: { alignItems: 'center', marginBottom: Spacing.xl },
  logo: { marginBottom: Spacing.md },
  title: { fontSize: 24, fontWeight: '700', color: Colors.ink, marginBottom: Spacing.sm, textAlign: 'center' },
  subtitle: { fontSize: 15, color: Colors.muted, textAlign: 'center', lineHeight: 22 },
  form: { marginBottom: Spacing.lg },
});
