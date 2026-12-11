import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Spacing, BorderRadius, Shadows } from '../constants/theme';
import { Ionicons } from '@expo/vector-icons';

const SECTIONS = [
  { title: 'Account', items: [
    { icon: 'person-outline', label: 'Edit profile', route: '/profile-edit' },
  ]},
  { title: 'Preferences', items: [
    { icon: 'notifications-outline', label: 'Notifications', route: '/notifications' },
    { icon: 'location-outline', label: 'Location settings', route: '/location-picker' },
  ]},
  { title: 'App', items: [
    { icon: 'shield-checkmark-outline', label: 'Food safety guidelines', route: '/food-safety' },
  ]},
  { title: 'About', items: [
    { icon: 'information-circle-outline', label: 'App version 1.0.0' },
  ]},
];

export default function SettingsScreen() {
  const router = useRouter();
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.headerBar}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}><Ionicons name="arrow-back" size={24} color={Colors.ink} /></TouchableOpacity>
        <Text style={styles.headerTitle}>Settings</Text>
        <View style={{ width: 40 }} />
      </View>
      <ScrollView contentContainerStyle={styles.scroll}>
        {SECTIONS.map((section, si) => (
          <View key={si}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            <View style={styles.card}>
              {section.items.map((item, i) => (
                <TouchableOpacity key={i} style={[styles.item, i < section.items.length - 1 && styles.border]}
                  onPress={() => item.route ? router.push(item.route) : undefined} disabled={!item.route}>
                  <Ionicons name={item.icon} size={20} color={Colors.primaryGreen} />
                  <Text style={styles.itemLabel}>{item.label}</Text>
                  <Ionicons name="chevron-forward" size={16} color={Colors.muted} />
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ))}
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
  sectionTitle: { fontSize: 13, fontWeight: '600', color: Colors.muted, textTransform: 'uppercase', marginTop: Spacing.base, marginBottom: 6, letterSpacing: 0.5 },
  card: { backgroundColor: Colors.white, borderRadius: BorderRadius.sm, ...Shadows.card },
  item: { flexDirection: 'row', alignItems: 'center', padding: Spacing.base },
  border: { borderBottomWidth: 1, borderBottomColor: Colors.line },
  itemLabel: { flex: 1, marginLeft: 12, fontSize: 15, color: Colors.ink },
});
