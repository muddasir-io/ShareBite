import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, KeyboardAvoidingView, Platform, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Spacing } from '../../constants/theme';
import Button from '../../components/Button';
import Input from '../../components/Input';
import BrandLogo from '../../components/BrandLogo';
import { useAuth } from '../../contexts/AuthContext';

export default function SignupScreen() {
  const router = useRouter();
  const { signup } = useAuth();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState('buyer');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const handleSignup = async () => {
    const normalizedEmail = email.trim().toLowerCase();
    const nextErrors = {};
    if (!fullName.trim()) nextErrors.fullName = 'Full name is required';
    if (!normalizedEmail) nextErrors.email = 'Email is required';
    else if (!/^\S+@\S+\.\S+$/.test(normalizedEmail)) nextErrors.email = 'Enter a valid email address';
    if (!password) nextErrors.password = 'Password is required';
    else if (password.length < 6) nextErrors.password = 'Use at least 6 characters';
    if (password !== confirmPassword) nextErrors.confirmPassword = 'Passwords do not match';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setLoading(true);
    try {
      const result = await signup(fullName.trim(), normalizedEmail, password, role);
      router.push({ pathname: '/(auth)/verify-email', params: { email: result.email, mode: 'signup' } });
    } catch (err) {
      Alert.alert('Sign Up Failed', err.message || 'Could not create account. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <View style={styles.header}>
            <BrandLogo size={76} style={{ marginBottom: Spacing.md }} />
            <Text style={styles.title}>Create account</Text>
            <Text style={styles.subtitle}>A little sharing.
A big difference.
Join the ShareBite community.</Text>
          </View>
          <View style={styles.form}>
            <Input label="Full name" placeholder="Full name" value={fullName}
              onChangeText={setFullName} icon="person-outline" error={errors.fullName} />
            <Input label="Email address" placeholder="you@example.com" value={email}
              onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" icon="mail-outline" error={errors.email} />
            <Input label="Password" placeholder="At least 6 characters" value={password}
              onChangeText={setPassword} secureTextEntry icon="lock-closed-outline" error={errors.password} />
            <Input label="Confirm password" placeholder="Enter your password again" value={confirmPassword}
              onChangeText={setConfirmPassword} secureTextEntry icon="lock-closed-outline" error={errors.confirmPassword} />
            <Text style={styles.roleLabel}>I want to join as</Text>
            <View style={styles.roleRow}>
              {['buyer', 'seller'].map((item) => (
                <TouchableOpacity key={item} onPress={() => setRole(item)} style={[styles.roleOption, role === item && styles.roleOptionActive]}>
                  <Text style={[styles.roleText, role === item && styles.roleTextActive]}>{item === 'buyer' ? 'Buyer' : 'Food seller'}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <View style={{ height: 8 }} />
            <Button title="Create account and send OTP" onPress={handleSignup} loading={loading} />
          </View>
          <View style={styles.footer}>
            <Text style={styles.footerText}>Already have an account? </Text>
            <Button title="Login" variant="text" onPress={() => router.push('/(auth)/login')}
              style={{ paddingHorizontal: 0 }} fullWidth={false} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scroll: { padding: Spacing.lg, flexGrow: 1 },
  header: { alignItems: 'center', marginBottom: Spacing.xl, marginTop: Spacing.lg },
  title: { fontSize: 24, fontWeight: '700', color: Colors.ink, marginBottom: Spacing.sm },
  subtitle: { fontSize: 16, color: Colors.muted, textAlign: 'center', lineHeight: 24 },
  form: { marginBottom: Spacing.lg },
  roleLabel: { color: Colors.ink, fontSize: 14, fontWeight: '600', marginTop: Spacing.md, marginBottom: Spacing.sm },
  roleRow: { flexDirection: 'row', gap: Spacing.sm },
  roleOption: { flex: 1, borderWidth: 1, borderColor: Colors.line, borderRadius: 10, padding: Spacing.md, alignItems: 'center' },
  roleOptionActive: { borderColor: Colors.primaryGreen, backgroundColor: Colors.primaryGreen + '12' },
  roleText: { color: Colors.muted, fontWeight: '600' },
  roleTextActive: { color: Colors.primaryGreen },
  footer: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: Spacing.md },
  footerText: { color: Colors.muted },
});
