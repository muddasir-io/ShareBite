import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Spacing } from '../constants/theme';
import Button from '../components/Button';
import { Ionicons } from '@expo/vector-icons';

export default function ReservationFailedScreen() {
  const router = useRouter();
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.errorCircle}><Ionicons name="close" size={56} color={Colors.white} /></View>
        <Text style={styles.title}>Reservation Unsuccessful</Text>
        <Text style={styles.subtitle}>Sorry, this food is no longer available or your reservation couldn't be completed. Please try again.</Text>
        <View style={styles.buttons}>
          <Button title="Try Again" onPress={() => router.back()} />
          <View style={{ height: 12 }} />
          <Button title="Back to Explore" variant="outline" onPress={() => router.replace('/(tabs)/explore')} />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: Spacing.lg },
  errorCircle: { width: 100, height: 100, borderRadius: 50, backgroundColor: Colors.error, justifyContent: 'center', alignItems: 'center', marginBottom: Spacing.lg },
  title: { fontSize: 24, fontWeight: '700', color: Colors.ink, textAlign: 'center' },
  subtitle: { fontSize: 15, color: Colors.muted, textAlign: 'center', marginTop: 8, lineHeight: 22 },
  buttons: { width: '100%', marginTop: Spacing.xl },
});
