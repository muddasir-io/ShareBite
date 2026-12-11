import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Spacing, BorderRadius } from '../../constants/theme';
import Button from '../../components/Button';
import { useAuth } from '../../contexts/AuthContext';
import { Ionicons } from '@expo/vector-icons';

export default function WelcomeScreen() {
  const router = useRouter();
  const { continueAsGuest } = useAuth();

  const handleGuest = async () => {
    await continueAsGuest();
    router.replace('/(tabs)/home');
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.logoContainer}>
          <View style={styles.iconCircle}>
            <Ionicons name="leaf" size={48} color={Colors.white} />
          </View>
          <Text style={styles.logoText}>ShareBite</Text>
        </View>

        <View style={styles.heroSection}>
          <Text style={styles.title}>Good Food. Less Waste.{'\n'}More Sharing.</Text>
          <Text style={styles.subtitle}>
            Discover surplus food, reserve for pickup, and share a little good with your community.
          </Text>
        </View>

        <View style={styles.illustration}>
          <Ionicons name="fast-food" size={80} color={Colors.primaryGreen} style={{ opacity: 0.3 }} />
        </View>
      </View>

      <View style={styles.buttons}>
        <Button title="Get started" onPress={() => router.push('/(auth)/login')} />
        <View style={{ height: 12 }} />
        <Button title="Continue as guest" variant="text" onPress={handleGuest} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background, padding: Spacing.lg },
  content: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  logoContainer: { alignItems: 'center', marginBottom: Spacing.xl },
  iconCircle: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: Colors.primaryGreen, justifyContent: 'center', alignItems: 'center', marginBottom: Spacing.md,
  },
  logoText: { fontSize: 28, fontWeight: '700', color: Colors.primaryGreen },
  heroSection: { alignItems: 'center', marginBottom: Spacing.xl },
  title: { fontSize: 28, fontWeight: '700', color: Colors.ink, textAlign: 'center', lineHeight: 36, marginBottom: Spacing.base },
  subtitle: { fontSize: 16, color: Colors.muted, textAlign: 'center', lineHeight: 24, paddingHorizontal: Spacing.base },
  illustration: { marginVertical: Spacing.xl },
  buttons: { paddingBottom: Spacing.lg },
});
