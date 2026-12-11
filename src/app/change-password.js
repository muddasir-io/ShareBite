import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Spacing } from '../constants/theme';
import { supabase } from '../lib/supabase';
import Input from '../components/Input';
import Button from '../components/Button';
import { Ionicons } from '@expo/vector-icons';

export default function ChangePasswordScreen() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const save = async () => {
    if (password.length < 6) { Alert.alert('Password too short', 'Use at least 6 characters.'); return; }
    if (password !== confirm) { Alert.alert('Passwords do not match', 'Enter the same password in both fields.'); return; }
    setLoading(true);
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      Alert.alert('Password changed', 'Your new password is now active.');
      router.back();
    } catch (error) { Alert.alert('Could not change password', error.message); }
    finally { setLoading(false); }
  };
  return <SafeAreaView style={styles.container}>
    <View style={styles.header}><TouchableOpacity onPress={() => router.back()}><Ionicons name="arrow-back" size={24} color={Colors.ink} /></TouchableOpacity><Text style={styles.title}>Change password</Text><View style={{ width: 24 }} /></View>
    <View style={styles.content}><Input label="New password" value={password} onChangeText={setPassword} secureTextEntry placeholder="At least 6 characters" /><Input label="Confirm password" value={confirm} onChangeText={setConfirm} secureTextEntry placeholder="Enter it again" /><Button title="Update password" onPress={save} loading={loading} /></View>
  </SafeAreaView>;
}
const styles = StyleSheet.create({ container: { flex: 1, backgroundColor: Colors.background }, header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: Spacing.base }, title: { color: Colors.ink, fontSize: 18, fontWeight: '700' }, content: { padding: Spacing.base } });
