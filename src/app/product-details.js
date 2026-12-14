import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, ActivityIndicator, Image } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Spacing, BorderRadius, Shadows } from '../constants/theme';
import { getFoodListingById } from '../database/database';
import { useAuth } from '../contexts/AuthContext';
import Button from '../components/Button';
import { Ionicons } from '@expo/vector-icons';

export default function ProductDetailsScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { user, isGuest } = useAuth();
  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [payment, setPayment] = useState('Cash');
  const [showExpiryWarning, setShowExpiryWarning] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const data = await getFoodListingById(id);
        setListing(data);
        if (data && new Date(data.expiryDate).toDateString() === new Date().toDateString()) {
          setShowExpiryWarning(true);
        }
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    })();
  }, [id]);

  const isSeller = user?.role === 'seller' || user?.role === 'both';
  const isDonation = !!listing?.isFreedonation;
  const isExpired = listing && new Date(listing.expiryDate) < new Date();
  const isExpiringSoon = listing && new Date(listing.expiryDate).toDateString() === new Date().toDateString();

  const getTimeLeft = () => {
    if (!listing?.pickupTimeEnd) return '';
    const [h, m] = listing.pickupTimeEnd.split(':').map(Number);
    const end = new Date(); end.setHours(h, m, 0);
    const diff = end - new Date();
    if (diff <= 0) return 'Expired';
    return `${Math.floor(diff / 3600000)}h ${Math.floor((diff % 3600000) / 60000)}m`;
  };

  const fmtTime = (t) => {
    if (!t) return '';
    const [h, m] = t.split(':').map(Number);
    return `${h > 12 ? h - 12 : h || 12}${m ? ':' + String(m).padStart(2, '0') : ''} ${h >= 12 ? 'PM' : 'AM'}`;
  };

  const handleReserve = () => {
    if (isSeller) { Alert.alert('Seller View-Only', 'Seller accounts can browse listings but cannot reserve or claim food.'); return; }
    if (isGuest || !user) { Alert.alert('Login Required', 'Please log in to reserve food.'); return; }
    if (isExpired) { Alert.alert('Expired', 'This food has expired and cannot be reserved.'); return; }
    if (quantity > listing.quantityAvailable) { Alert.alert('Not Available', 'Not enough quantity available.'); return; }
    const total = isDonation ? 0 : listing.discountedPrice * quantity;
    router.push(`/checkout?listingId=${listing.id}&quantity=${quantity}&payment=${payment}&total=${total}`);
  };

  if (loading) return <SafeAreaView style={styles.container}><View style={styles.center}><ActivityIndicator size="large" color={Colors.primaryGreen} /></View></SafeAreaView>;
  if (!listing) return <SafeAreaView style={styles.container}><View style={styles.center}><Text>Food not found</Text></View></SafeAreaView>;

  return (
    <SafeAreaView style={styles.container}>
      {/* Fixed Header */}
      <View style={styles.headerBar}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}><Ionicons name="arrow-back" size={24} color={Colors.ink} /></TouchableOpacity>
        <Text style={styles.headerTitle}>Product details</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView>
        {/* Image */}
        <View style={styles.imageArea}>
          {listing.imageUrl ? (
            <Image source={{ uri: listing.imageUrl }} style={styles.productImage} resizeMode="contain" />
          ) : (
            <Ionicons name="nutrition-outline" size={56} color={Colors.primaryGreen} />
          )}
          {listing.discount > 0 && !isDonation && (
            <View style={styles.discountBadge}><Text style={styles.discountText}>{listing.discount}% OFF</Text></View>
          )}
          {isDonation && <View style={[styles.discountBadge, { backgroundColor: Colors.primaryGreen }]}><Text style={styles.discountText}>FREE</Text></View>}
        </View>

        <View style={styles.content}>
          <Text style={styles.name}>{listing.name}</Text>
          <View style={styles.priceRow}>
            {isDonation ? <Text style={styles.freeTag}>FREE DONATION</Text> : (
              <>
                <Text style={styles.price}>Rs. {listing.discountedPrice}</Text>
                <Text style={styles.origPrice}> Rs. {listing.originalPrice}</Text>
              </>
            )}
          </View>

          {/* Timer */}
          {!isDonation && <View style={styles.timer}><Ionicons name="time-outline" size={16} color={Colors.orange} /><Text style={styles.timerText}>Ends in: {getTimeLeft()}</Text></View>}

          {/* Expiry Warning */}
          {isExpiringSoon && showExpiryWarning && (
            <View style={styles.warningBanner}>
              <Ionicons name="warning-outline" size={18} color={Colors.orange} />
              <Text style={styles.warningText}> Food expiring soon</Text>
              <TouchableOpacity onPress={() => setShowExpiryWarning(false)}><Text style={styles.dismissText}>Dismiss</Text></TouchableOpacity>
            </View>
          )}

          {/* Store Info */}
          <View style={styles.storeCard}>
            <Ionicons name="storefront-outline" size={20} color={Colors.primaryGreen} />
            <View style={{ marginLeft: 8 }}>
              <Text style={styles.storeName}>{listing.storeName}</Text>
              <Text style={styles.storeInfo}>Pickup: Today, {fmtTime(listing.pickupTimeEnd)}</Text>
            </View>
          </View>

          {/* About */}
          <Text style={styles.sectionTitle}>About this food</Text>
          <Text style={styles.description}>{listing.description || 'Delicious food available for rescue.'}</Text>
          <View style={styles.tags}>
            <View style={styles.tag}><Text style={styles.tagText}>Surplus food</Text></View>
            <View style={styles.tag}><Text style={styles.tagText}>Local pickup</Text></View>
          </View>

          {/* Freshness Info */}
          {listing.storageInfo && (
            <View style={styles.freshnessCard}>
              <Ionicons name="snow-outline" size={18} color={Colors.primaryGreen} />
              <Text style={styles.freshnessText}>{listing.storageInfo}</Text>
            </View>
          )}
          <View style={styles.freshnessCard}>
            <Ionicons name="calendar-outline" size={18} color={Colors.primaryGreen} />
            <Text style={styles.freshnessText}>Expires: {listing.expiryDate}</Text>
          </View>

          {isSeller ? (
            <View style={styles.sellerNotice}>
              <Ionicons name="eye-outline" size={20} color={Colors.primaryGreen} />
              <Text style={styles.sellerNoticeText}>
                Seller accounts are view-only for other listings and cannot reserve or claim food.
              </Text>
            </View>
          ) : (
            <>
              {/* Payment */}
              {!isDonation && (
                <>
                  <Text style={styles.sectionTitle}>Payment method</Text>
                  {['Cash', 'JazzCash', 'Easypaisa'].map((m) => (
                    <TouchableOpacity key={m} style={[styles.paymentOption, payment === m && styles.paymentActive]} onPress={() => setPayment(m)}>
                      <View style={[styles.radio, payment === m && styles.radioActive]} />
                      <Text style={styles.paymentText}>{m}</Text>
                    </TouchableOpacity>
                  ))}
                </>
              )}

              {/* Quantity */}
              <Text style={styles.sectionTitle}>Quantity</Text>
              <View style={styles.quantityRow}>
                <TouchableOpacity style={styles.qtyBtn} onPress={() => setQuantity(Math.max(1, quantity - 1))}><Ionicons name="remove" size={20} color={Colors.ink} /></TouchableOpacity>
                <Text style={styles.qtyText}>{quantity}</Text>
                <TouchableOpacity style={styles.qtyBtn} onPress={() => setQuantity(Math.min(listing.quantityAvailable, quantity + 1))}><Ionicons name="add" size={20} color={Colors.ink} /></TouchableOpacity>
                <Text style={styles.qtyAvail}>({listing.quantityAvailable} available)</Text>
              </View>

              <View style={{ height: 16 }} />
              <Button title={isDonation ? 'Claim free' : 'Reserve now'} onPress={handleReserve} disabled={isExpired || listing.quantityAvailable < 1} />
            </>
          )}
          <View style={{ height: 24 }} />
        </View>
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
  imageArea: { height: 280, width: '100%', backgroundColor: Colors.pale, justifyContent: 'center', alignItems: 'center', overflow: 'hidden' },
  productImage: { width: '100%', height: '100%' },
  discountBadge: { position: 'absolute', top: 12, left: 12, backgroundColor: Colors.orange, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  discountText: { color: Colors.white, fontSize: 14, fontWeight: '700' },
  content: { padding: Spacing.base },
  name: { fontSize: 22, fontWeight: '700', color: Colors.ink },
  priceRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  price: { fontSize: 22, fontWeight: '700', color: Colors.primaryGreen },
  origPrice: { fontSize: 16, color: Colors.muted, textDecorationLine: 'line-through' },
  freeTag: { fontSize: 20, fontWeight: '700', color: Colors.primaryGreen },
  timer: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
  timerText: { marginLeft: 4, fontSize: 14, color: Colors.orange, fontWeight: '600' },
  warningBanner: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.warm, padding: Spacing.md, borderRadius: BorderRadius.sm, marginTop: Spacing.sm },
  warningText: { flex: 1, color: Colors.orange, fontWeight: '600', fontSize: 14 },
  dismissText: { color: Colors.muted, fontSize: 13 },
  storeCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.white, padding: Spacing.md, borderRadius: BorderRadius.sm, marginTop: Spacing.sm, ...Shadows.card },
  storeName: { fontSize: 15, fontWeight: '600', color: Colors.ink },
  storeInfo: { fontSize: 13, color: Colors.muted },
  sectionTitle: { fontSize: 16, fontWeight: '600', color: Colors.ink, marginTop: Spacing.base, marginBottom: 8 },
  description: { fontSize: 14, color: Colors.muted, lineHeight: 22 },
  tags: { flexDirection: 'row', marginTop: 8, gap: 8 },
  tag: { backgroundColor: Colors.pale, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  tagText: { fontSize: 12, color: Colors.primaryGreen, fontWeight: '500' },
  freshnessCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.pale, padding: Spacing.md, borderRadius: BorderRadius.sm, marginTop: 8 },
  freshnessText: { marginLeft: 8, fontSize: 13, color: Colors.ink },
  paymentOption: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 4 },
  paymentActive: {},
  radio: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: Colors.line, marginRight: 10 },
  radioActive: { borderColor: Colors.primaryGreen, backgroundColor: Colors.primaryGreen },
  paymentText: { fontSize: 15, color: Colors.ink },
  quantityRow: { flexDirection: 'row', alignItems: 'center' },
  qtyBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: Colors.white, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: Colors.line },
  qtyText: { fontSize: 18, fontWeight: '600', color: Colors.ink, marginHorizontal: 20 },
  qtyAvail: { fontSize: 13, color: Colors.muted, marginLeft: 8 },
  sellerNotice: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.pale, padding: Spacing.md, borderRadius: BorderRadius.sm, marginTop: Spacing.base, gap: 10 },
  sellerNoticeText: { flex: 1, fontSize: 13, color: Colors.ink, lineHeight: 19, fontWeight: '500' },
});
