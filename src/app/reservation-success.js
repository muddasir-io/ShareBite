import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Spacing, BorderRadius } from '../constants/theme';
import Button from '../components/Button';
import { Ionicons } from '@expo/vector-icons';

export default function ReservationSuccessScreen() {
  const router = useRouter();
  const { orderId } = useLocalSearchParams();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.checkCircle}><Ionicons name="checkmark" size={56} color={Colors.white} /></View>
        <Text style={styles.title}>Reservation Successful!</Text>
        <Text style={styles.subtitle}>Your food has been reserved. Show your QR at pickup.</Text>
        {orderId && <Text style={styles.orderId}>Order ID: #{orderId}</Text>}
        <View style={styles.buttons}>
          <Button title="Track Order" onPress={() => router.replace(`/order-tracking?orderId=${orderId}`)} />
          <View style={{ height: 12 }} />
          <Button title="Back to Home" variant="outline" onPress={() => router.replace('/(tabs)/home')} />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: Spacing.lg },
  checkCircle: { width: 100, height: 100, borderRadius: 50, backgroundColor: Colors.primaryGreen, justifyContent: 'center', alignItems: 'center', marginBottom: Spacing.lg },
  title: { fontSize: 24, fontWeight: '700', color: Colors.ink, textAlign: 'center' },
  subtitle: { fontSize: 15, color: Colors.muted, textAlign: 'center', marginTop: 8, lineHeight: 22 },
  orderId: { fontSize: 16, fontWeight: '600', color: Colors.primaryGreen, marginTop: Spacing.base },
  buttons: { width: '100%', marginTop: Spacing.xl },
});
