import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Spacing, BorderRadius, Shadows } from '../constants/theme';
import { useAuth } from '../contexts/AuthContext';
import { createReport } from '../database/database';
import Button from '../components/Button';
import Input from '../components/Input';
import { Ionicons } from '@expo/vector-icons';

const TYPES = ['Report bad food', 'Report seller', 'Other issue'];

export default function ReportScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [type, setType] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!user?.id) { Alert.alert('Sign in required', 'Please sign in before submitting a report.'); return; }
    if (!type) { Alert.alert('Error', 'Please select a report type.'); return; }
    if (!description.trim()) { Alert.alert('Error', 'Please describe the issue.'); return; }
    setLoading(true);
    try {
      await createReport(user?.id, type, description.trim());
      Alert.alert('Report Submitted', 'Thank you for helping keep ShareBite safe.', [{ text: 'OK', onPress: () => router.back() }]);
    } catch (err) { Alert.alert('Error', err.message); }
    finally { setLoading(false); }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.headerBar}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}><Ionicons name="arrow-back" size={24} color={Colors.ink} /></TouchableOpacity>
        <Text style={styles.headerTitle}>Report issue</Text>
        <View style={{ width: 40 }} />
      </View>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.subtitle}>Help keep ShareBite{'\n'}safe and reliable.</Text>
        <Text style={styles.label}>What would you like to report?</Text>
        {TYPES.map((t) => (
          <TouchableOpacity key={t} style={[styles.typeOption, type === t && styles.typeActive]} onPress={() => setType(t)}>
            <View style={[styles.radio, type === t && styles.radioFilled]} />
            <Text style={[styles.typeText, type === t && { color: Colors.primaryGreen }]}>{t}</Text>
          </TouchableOpacity>
        ))}
        <Input label="Describe the issue" placeholder="Describe the issue..." value={description}
          onChangeText={setDescription} multiline numberOfLines={4} />
        <Button title="Submit" onPress={handleSubmit} loading={loading} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  headerBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.base, paddingVertical: Spacing.sm },
  backBtn: { width: 40, height: 40, justifyContent: 'center' },
  headerTitle: { flex: 1, textAlign: 'center', fontSize: 17, fontWeight: '600', color: Colors.ink },
  scroll: { padding: Spacing.base },
  subtitle: { fontSize: 20, fontWeight: '700', color: Colors.ink, marginBottom: Spacing.lg, lineHeight: 28 },
  label: { fontSize: 15, fontWeight: '600', color: Colors.ink, marginBottom: 8 },
  typeOption: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, paddingHorizontal: 4, borderBottomWidth: 1, borderBottomColor: Colors.line },
  typeActive: {},
  radio: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: Colors.line, marginRight: 12 },
  radioFilled: { borderColor: Colors.primaryGreen, backgroundColor: Colors.primaryGreen },
  typeText: { fontSize: 15, color: Colors.ink },
});
