import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Alert, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Spacing } from '../constants/theme';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import Input from '../components/Input';
import Button from '../components/Button';
import { Ionicons } from '@expo/vector-icons';

export default function ProfileEditScreen() {
  const router = useRouter();
  const { user, refreshUser } = useAuth();
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [loading, setLoading] = useState(false);
  useEffect(() => setFullName(user?.fullName || ''), [user]);
  const save = async () => {
    if (!fullName.trim()) { Alert.alert('Name required', 'Enter your name.'); return; }
    setLoading(true);
    try {
      const { error } = await supabase.from('profiles').update({ full_name: fullName.trim(), updated_at: new Date().toISOString() }).eq('id', user.id);
      if (error) throw error;
      await refreshUser();
      Alert.alert('Profile updated', 'Your name has been saved.');
      router.back();
    } catch (error) { Alert.alert('Update failed', error.message); }
    finally { setLoading(false); }
  };
  return <SafeAreaView style={styles.container}>
    <View style={styles.header}><TouchableOpacity onPress={() => router.back()}><Ionicons name="arrow-back" size={24} color={Colors.ink} /></TouchableOpacity><Text style={styles.title}>Edit profile</Text><View style={{ width: 24 }} /></View>
    <View style={styles.content}><Input label="Full name" value={fullName} onChangeText={setFullName} placeholder="Your full name" />
      <Text style={styles.note}>Phone number and account type are managed by your verified account.</Text><Button title="Save changes" onPress={save} loading={loading} /></View>
  </SafeAreaView>;
}
const styles = StyleSheet.create({ container: { flex: 1, backgroundColor: Colors.background }, header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: Spacing.base }, title: { color: Colors.ink, fontSize: 18, fontWeight: '700' }, content: { padding: Spacing.base }, note: { color: Colors.muted, fontSize: 13, marginBottom: Spacing.lg } });
