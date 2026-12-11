import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Spacing } from '../../constants/theme';
import Button from '../../components/Button';
import Input from '../../components/Input';
import { useAuth } from '../../contexts/AuthContext';

export default function VerifyEmailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const email = String(params.email || '');
  const mode = String(params.mode || 'signup');
  const { verifyEmail, resendEmailOtp } = useAuth();
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);

  const handleVerify = async () => {
    const token = code.trim();
    if (!/^\d{6}$/.test(token)) {
      Alert.alert('Invalid code', 'Enter the 6-digit verification code sent to your email.');
      return;
    }
    setLoading(true);
    try {
      await verifyEmail(email, token);
      router.replace('/(tabs)/home');
    } catch (error) {
      Alert.alert('Verification failed', error.message || 'Please check the code and try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setResending(true);
    try {
      await resendEmailOtp(email);
      setCode('');
      Alert.alert('New code sent', `A new verification code has been sent to ${email}.`);
    } catch (error) {
      Alert.alert('Could not resend code', error.message || 'Please wait a moment and try again.');
    } finally {
      setResending(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.content}>
        <Text style={styles.title}>Verify your email</Text>
        <Text style={styles.subtitle}>
          We sent a 6-digit signup verification code to {email}. Enter it below to verify your email and activate your ShareBite account.
        </Text>
        <Input label="6-digit verification code" placeholder="123456" value={code}
          onChangeText={(value) => setCode(value.replace(/\D/g, '').slice(0, 6))}
          keyboardType="number-pad" icon="key-outline" />
        <Button title="Verify email and continue" onPress={handleVerify} loading={loading} />
        <View style={{ height: Spacing.sm }} />
        <Button title="Resend verification code" variant="text" onPress={handleResend} loading={resending} />
        <Button title="Back to signup" variant="text" onPress={() => router.replace('/(auth)/signup')} />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { flex: 1, justifyContent: 'center', padding: Spacing.lg },
  title: { fontSize: 25, fontWeight: '700', color: Colors.ink, marginBottom: Spacing.sm },
  subtitle: { fontSize: 15, color: Colors.muted, lineHeight: 23, marginBottom: Spacing.xl },
});
