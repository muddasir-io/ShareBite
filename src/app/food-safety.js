import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Spacing, BorderRadius, Shadows } from '../constants/theme';
import Button from '../components/Button';
import { Ionicons } from '@expo/vector-icons';

const ITEMS = [
  { icon: 'shield-checkmark-outline', title: 'Only verified sellers', desc: 'Choose food from trusted local sellers.' },
  { icon: 'calendar-outline', title: 'Check expiry date', desc: 'Always check before you collect.' },
  { icon: 'flag-outline', title: 'Report suspicious listings', desc: 'Help keep the community safe.' },
];

export default function FoodSafetyScreen() {
  const router = useRouter();
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.headerBar}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}><Ionicons name="arrow-back" size={24} color={Colors.ink} /></TouchableOpacity>
        <Text style={styles.headerTitle}>Food safety</Text>
        <View style={{ width: 40 }} />
      </View>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>Food safety is our priority</Text>
        {ITEMS.map((item, i) => (
          <View key={i} style={styles.card}>
            <View style={styles.iconCircle}><Ionicons name={item.icon} size={28} color={Colors.primaryGreen} /></View>
            <Text style={styles.cardTitle}>{item.title}</Text>
            <Text style={styles.cardDesc}>{item.desc}</Text>
          </View>
        ))}
        <Button title="Got it" onPress={() => router.back()} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  headerBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.base, paddingVertical: Spacing.sm },
  backBtn: { width: 40, height: 40, justifyContent: 'center' },
  headerTitle: { flex: 1, textAlign: 'center', fontSize: 17, fontWeight: '600', color: Colors.ink },
  scroll: { padding: Spacing.base, paddingBottom: 32 },
  title: { fontSize: 22, fontWeight: '700', color: Colors.ink, textAlign: 'center', marginVertical: Spacing.lg },
  card: { backgroundColor: Colors.white, padding: Spacing.lg, borderRadius: BorderRadius.sm, alignItems: 'center', marginBottom: Spacing.base, ...Shadows.card },
  iconCircle: { width: 56, height: 56, borderRadius: 28, backgroundColor: Colors.pale, justifyContent: 'center', alignItems: 'center', marginBottom: Spacing.sm },
  cardTitle: { fontSize: 16, fontWeight: '600', color: Colors.ink },
  cardDesc: { fontSize: 14, color: Colors.muted, textAlign: 'center', marginTop: 4 },
});
