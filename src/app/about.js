import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Spacing, BorderRadius, Shadows } from '../constants/theme';
import BrandLogo from '../components/BrandLogo';
import { Ionicons } from '@expo/vector-icons';

export default function AboutScreen() {
  const router = useRouter();
  const items = [
    { label: 'FAQs', action: () => Alert.alert('FAQs', 'Q: What is ShareBite?\nA: A community platform for discounted surplus food and safe food donations.\n\nQ: How do I reserve food?\nA: Browse, select, and confirm.\n\nQ: Is the food safe?\nA: Check seller details, expiry information, and storage instructions before collecting food. ShareBite does not replace food-safety checks.') },
    { label: 'Contact us', action: () => Alert.alert('Contact Us', 'For this project build, please use the in-app Report an Issue option to send feedback to the project team.') },
    { label: 'Terms & conditions', action: () => Alert.alert('Terms & Conditions', 'By using ShareBite, you agree to our terms of service. Food quality and safety are the responsibility of sellers.') },
    { label: 'Privacy policy', action: () => Alert.alert('Privacy Policy', 'ShareBite stores account and listing information in its connected database to provide app features. Do not submit sensitive personal information. This project build is a prototype and its privacy practices should be reviewed before public release.') },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.headerBar}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}><Ionicons name="arrow-back" size={24} color={Colors.ink} /></TouchableOpacity>
        <Text style={styles.headerTitle}>About & help</Text>
        <View style={{ width: 40 }} />
      </View>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.hero}>
          <BrandLogo size={92} />
          <Text style={styles.tagline}>More sharing. Less waste.</Text>
          <Text style={styles.desc}>ShareBite connects community members and food sellers to rescue suitable surplus food through discounted listings and free donations.</Text>
        </View>
        <View style={styles.menuCard}>
          {items.map((item, i) => (
            <TouchableOpacity key={i} style={[styles.menuItem, i < items.length - 1 && styles.menuBorder]} onPress={item.action}>
              <Text style={styles.menuLabel}>{item.label}</Text>
              <Ionicons name="chevron-forward" size={16} color={Colors.muted} />
            </TouchableOpacity>
          ))}
        </View>
        <TouchableOpacity style={styles.reportBtn} onPress={() => router.push('/report')}>
          <Ionicons name="flag-outline" size={20} color={Colors.orange} />
          <Text style={styles.reportText}>Report an issue</Text>
        </TouchableOpacity>
        <View style={styles.footer}>
          <Ionicons name="heart" size={16} color={Colors.primaryGreen} />
          <Text style={styles.footerText}> Good food brings us together.</Text>
        </View>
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
  hero: { alignItems: 'center', marginVertical: Spacing.lg },
  tagline: { fontSize: 22, fontWeight: '700', color: Colors.ink, marginTop: 12 },
  desc: { fontSize: 14, color: Colors.muted, textAlign: 'center', marginTop: 8, lineHeight: 22 },
  menuCard: { backgroundColor: Colors.white, borderRadius: BorderRadius.sm, ...Shadows.card },
  menuItem: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: Spacing.base },
  menuBorder: { borderBottomWidth: 1, borderBottomColor: Colors.line },
  menuLabel: { fontSize: 15, fontWeight: '500', color: Colors.ink },
  reportBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: Spacing.lg, padding: Spacing.base },
  reportText: { marginLeft: 8, fontSize: 15, fontWeight: '500', color: Colors.orange },
  footer: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: Spacing.xl },
  footerText: { fontSize: 14, color: Colors.muted, fontStyle: 'italic' },
});
