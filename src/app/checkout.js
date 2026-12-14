import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Spacing, BorderRadius, Shadows } from '../constants/theme';
import { getFoodListingById, createReservation, claimFreeListing } from '../database/database';
import { useAuth } from '../contexts/AuthContext';
import Button from '../components/Button';
import { Ionicons } from '@expo/vector-icons';

export default function CheckoutScreen() {
  const router = useRouter();
  const { listingId, quantity: qtyStr, payment: paymentParam, total: totalStr } = useLocalSearchParams();
  const { user } = useAuth();
  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [payment, setPayment] = useState(paymentParam || 'Cash');
  const qty = parseInt(qtyStr) || 1;
  const total = parseFloat(totalStr) || 0;

  useEffect(() => {
    (async () => {
      try { setListing(await getFoodListingById(listingId)); }
      catch (e) { console.error(e); }
      finally { setLoading(false); }
    })();
  }, [listingId]);

  const isSeller = user?.role === 'seller' || user?.role === 'both';
  const isDonation = !!listing?.isFreedonation;
  const fmtTime = (t) => { if (!t) return ''; const [h] = t.split(':').map(Number); return `${h > 12 ? h - 12 : h || 12} ${h >= 12 ? 'PM' : 'AM'}`; };

  const handleConfirm = async () => {
    if (isSeller) { Alert.alert('Seller View-Only', 'Seller accounts cannot reserve or claim food.'); return; }
    if (submitting) return;
    setSubmitting(true);
    try {
      if (isDonation) {
        await claimFreeListing(listing.id, qty);
        Alert.alert('Success!', 'You have claimed this donation.', [{ text: 'OK', onPress: () => router.replace('/(tabs)/orders') }]);
      } else {
        const orderId = await createReservation(user.id, listing.id, qty, total, payment);
        router.replace(`/reservation-success?orderId=${orderId}`);
      }
    } catch (err) {
      Alert.alert('Reservation Failed', err.message || 'Could not complete reservation.');
      router.replace('/reservation-failed');
    } finally { setSubmitting(false); }
  };

  if (loading) return <SafeAreaView style={styles.container}><View style={styles.center}><ActivityIndicator size="large" color={Colors.primaryGreen} /></View></SafeAreaView>;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.headerBar}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}><Ionicons name="arrow-back" size={24} color={Colors.ink} /></TouchableOpacity>
        <Text style={styles.headerTitle}>Checkout</Text>
        <View style={{ width: 40 }} />
      </View>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.sectionTitle}>Your reservation</Text>
        <View style={styles.card}>
          <Text style={styles.itemName}>{listing?.name} × {qty}</Text>
          <Text style={styles.itemStore}>{listing?.storeName}</Text>
          <Text style={styles.itemPrice}>{isDonation ? 'FREE' : `Rs. ${total}`}</Text>
        </View>

        <View style={styles.card}>
          <View style={styles.row}><Ionicons name="storefront-outline" size={18} color={Colors.primaryGreen} /><Text style={styles.cardLabel}>{listing?.storeName}</Text></View>
          <View style={styles.row}><Ionicons name="time-outline" size={18} color={Colors.primaryGreen} /><Text style={styles.cardLabel}>Today, {fmtTime(listing?.pickupTimeStart)}–{fmtTime(listing?.pickupTimeEnd)}</Text></View>
        </View>

        {!isDonation && (
          <>
            <Text style={styles.sectionTitle}>Payment method</Text>
            {['Cash', 'JazzCash', 'Easypaisa'].map((m) => (
              <TouchableOpacity key={m} style={[styles.paymentOption, payment === m && styles.paymentActive]} onPress={() => setPayment(m)}>
                <View style={[styles.radio, payment === m && styles.radioFilled]} />
                <Text style={styles.paymentText}>{m}</Text>
              </TouchableOpacity>
            ))}
          </>
        )}

        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalPrice}>{isDonation ? 'FREE' : `Rs. ${total}`}</Text>
        </View>

        <Button title="Confirm reservation" onPress={handleConfirm} loading={submitting} disabled={submitting} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  headerBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.base, paddingVertical: Spacing.sm },
  backBtn: { width: 40, height: 40, justifyContent: 'center' },
  headerTitle: { flex: 1, textAlign: 'center', fontSize: 17, fontWeight: '600', color: Colors.ink },
  scroll: { padding: Spacing.base, paddingBottom: 32 },
  sectionTitle: { fontSize: 16, fontWeight: '600', color: Colors.ink, marginTop: Spacing.base, marginBottom: 8 },
  card: { backgroundColor: Colors.white, padding: Spacing.base, borderRadius: BorderRadius.sm, marginBottom: Spacing.sm, ...Shadows.card },
  itemName: { fontSize: 16, fontWeight: '600', color: Colors.ink },
  itemStore: { fontSize: 13, color: Colors.muted, marginTop: 2 },
  itemPrice: { fontSize: 18, fontWeight: '700', color: Colors.primaryGreen, marginTop: 4 },
  row: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  cardLabel: { marginLeft: 8, fontSize: 14, color: Colors.ink },
  paymentOption: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12 },
  paymentActive: {},
  radio: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: Colors.line, marginRight: 10 },
  radioFilled: { borderColor: Colors.primaryGreen, backgroundColor: Colors.primaryGreen },
  paymentText: { fontSize: 15, color: Colors.ink },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginVertical: Spacing.base, paddingTop: Spacing.base, borderTopWidth: 1, borderTopColor: Colors.line },
  totalLabel: { fontSize: 18, fontWeight: '600', color: Colors.ink },
  totalPrice: { fontSize: 22, fontWeight: '700', color: Colors.primaryGreen },
});
