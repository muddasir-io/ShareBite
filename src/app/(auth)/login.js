import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Spacing } from '../../constants/theme';
import Button from '../../components/Button';
import Input from '../../components/Input';
import { useAuth } from '../../contexts/AuthContext';
import { Ionicons } from '@expo/vector-icons';

export default function LoginScreen() {
  const router = useRouter();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [loginError, setLoginError] = useState('');

  const handleLogin = async () => {
    const normalizedEmail = email.trim().toLowerCase();
    const nextErrors = {};
    if (!normalizedEmail) nextErrors.email = 'Email address is required';
    else if (!/^\S+@\S+\.\S+$/.test(normalizedEmail)) nextErrors.email = 'Enter a valid email address';
    if (!password) nextErrors.password = 'Password is required';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setLoading(true);
    try {
      await login(normalizedEmail, password);
      router.replace('/(tabs)/home');
    } catch (err) {
      setLoginError('Incorrect email or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <View style={styles.header}>
            <View style={styles.iconCircle}><Ionicons name="leaf" size={32} color={Colors.white} /></View>
            <Text style={styles.title}>Welcome to ShareBite</Text>
            <Text style={styles.subtitle}>Welcome back.
Log in with your email and password.</Text>
          </View>
          <View style={styles.form}>
            <Input label="Email address" placeholder="you@example.com" value={email}
              onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" icon="mail-outline" error={errors.email} />
            <Input label="Password" placeholder="Enter your password" value={password}
              onChangeText={setPassword} secureTextEntry icon="lock-closed-outline" error={errors.password} />
            {loginError ? <Text style={styles.loginError}>{loginError}</Text> : null}
            <Button title="Login" onPress={handleLogin} loading={loading} />
          </View>
          <View style={styles.divider}>
            <View style={styles.line} /><Text style={styles.orText}>OR</Text><View style={styles.line} />
          </View>
          <Button title="Create account" variant="outline" onPress={() => router.push('/(auth)/signup')} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scroll: { padding: Spacing.lg, flexGrow: 1 },
  header: { alignItems: 'center', marginBottom: Spacing.xl, marginTop: Spacing.xl },
  iconCircle: { width: 56, height: 56, borderRadius: 28, backgroundColor: Colors.primaryGreen, justifyContent: 'center', alignItems: 'center', marginBottom: Spacing.md },
  title: { fontSize: 24, fontWeight: '700', color: Colors.ink, marginBottom: Spacing.sm },
  subtitle: { fontSize: 16, color: Colors.muted, textAlign: 'center', lineHeight: 24 },
  form: { marginBottom: Spacing.lg },
  loginError: { color: '#D32F2F', fontSize: 14, fontWeight: '600', marginBottom: 10, textAlign: 'center' },
  divider: { flexDirection: 'row', alignItems: 'center', marginVertical: Spacing.lg },
  line: { flex: 1, height: 1, backgroundColor: Colors.line },
  orText: { marginHorizontal: Spacing.base, color: Colors.muted, fontSize: 14 },
});
