import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, FlatList, ActivityIndicator, RefreshControl } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Spacing, BorderRadius, Shadows } from '../../constants/theme';
import { useAuth } from '../../contexts/AuthContext';
import { useLocation } from '../../contexts/LocationContext';
import { useNotifications } from '../../contexts/NotificationContext';
import { getFoodListings } from '../../database/database';
import BrandLogo from '../../components/BrandLogo';
import LazyImage from '../../components/LazyImage';
import { Ionicons } from '@expo/vector-icons';

const CATEGORIES = ['All', 'Bakery & Cafe', 'Groceries', 'Meals', 'Snacks', 'Drinks'];

export default function HomeScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { location } = useLocation();
  const { unreadCount, refreshNotifications } = useNotifications();
  const isSeller = user?.role === 'seller' || user?.role === 'both';
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [listings, setListings] = useState([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async (forceRefresh = false) => {
    try {
      const foodData = await getFoodListings(selectedCategory === 'All' ? null : selectedCategory, null, { forceRefresh });
      setListings(foodData || []);
    } catch (err) {
      console.error('Error loading data:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [selectedCategory]);

  useEffect(() => { loadData(false); }, [loadData]);

  useFocusEffect(
    useCallback(() => {
      refreshNotifications();
    }, [refreshNotifications])
  );

  const onRefresh = () => {
    setRefreshing(true);
    loadData(true);
    refreshNotifications();
  };

  const renderFoodCard = ({ item, index }) => {
    const isDonation = item.isFreedonation === 1 || item.discountedPrice === 0;
    return (
      <TouchableOpacity style={styles.foodCard} onPress={() => router.push(`/product-details?id=${item.id}`)} activeOpacity={0.7}>
        <View style={styles.foodImage}>
          <LazyImage
            uri={item.imageUrl}
            width="100%"
            height={190}
            resizeMode="contain"
            lazy={index >= 2}
            placeholder={<Ionicons name={getCatIcon(item.category)} size={28} color={Colors.primaryGreen} />}
          />
          {item.discount > 0 && !isDonation && (
            <View style={styles.badge}><Text style={styles.badgeText}>Save {item.discount}%</Text></View>
          )}
          {isDonation && (
            <View style={[styles.badge, { backgroundColor: Colors.primaryGreen }]}><Text style={styles.badgeText}>FREE</Text></View>
          )}
        </View>
        <View style={styles.foodInfo}>
          <Text style={styles.foodName} numberOfLines={1}>{item.name}</Text>
          <Text style={styles.foodStore}>{item.storeName} · {item.storeDistance}</Text>
          <View style={styles.priceRow}>
            {isDonation ? <Text style={styles.freeLabel}>FREE DONATION</Text> : (
              <>
                <Text style={styles.price}>Rs. {item.discountedPrice}</Text>
                <Text style={styles.origPrice}> Rs. {item.originalPrice}</Text>
              </>
            )}
          </View>
          <Text style={styles.infoText}>{item.quantityAvailable} left · Save {item.discount}%</Text>
          <Text style={styles.pickupText}>Pickup today{'\n'}{fmtTime(item.pickupTimeStart)}–{fmtTime(item.pickupTimeEnd)}</Text>
          <TouchableOpacity
            style={[
              styles.reserveBtn,
              !isSeller && isDonation && { backgroundColor: Colors.orange },
              isSeller && { backgroundColor: Colors.pale },
            ]}
            onPress={() => router.push(`/product-details?id=${item.id}`)}>
            <Text style={[styles.reserveBtnText, isSeller && { color: Colors.primaryGreen }]}>
              {isSeller ? 'View details' : (isDonation ? 'Claim free' : 'Reserve')}
            </Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.primaryGreen} />
          <Text style={styles.loadingText}>Finding fresh deals near you...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <ScrollView refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primaryGreen} />}>
        {/* Top Bar: Location + Notification Bell */}
        <View style={styles.topRow}>
          <TouchableOpacity style={styles.locationBar} onPress={() => router.push('/location-picker')}>
            <Ionicons name="location-outline" size={20} color={Colors.primaryGreen} />
            <Text style={styles.locationText} numberOfLines={1}>{location.isSet ? location.address : 'Select your location'}</Text>
            <Ionicons name="chevron-down" size={16} color={Colors.muted} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.notifBtn}
            onPress={() => router.push('/notifications')}
            accessibilityLabel="Notifications"
          >
            <Ionicons name="notifications-outline" size={22} color={Colors.ink} />
            {unreadCount > 0 && (
              <View style={styles.notifBadge}>
                <Text style={styles.notifBadgeText}>{unreadCount > 99 ? '99+' : unreadCount}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        {/* Search Bar */}
        <TouchableOpacity style={styles.searchBar} onPress={() => router.push('/(tabs)/explore')}>
          <Ionicons name="search-outline" size={20} color={Colors.muted} />
          <Text style={styles.searchText}>Search surplus food...</Text>
        </TouchableOpacity>

        {/* Categories */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catScroll} contentContainerStyle={styles.catContainer}>
          {CATEGORIES.map((cat) => (
            <TouchableOpacity key={cat} style={[styles.catPill, selectedCategory === cat && styles.catPillActive]}
              onPress={() => setSelectedCategory(cat)}>
              <Text style={[styles.catText, selectedCategory === cat && styles.catTextActive]}>{cat}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Rescue Banner */}
        <View style={styles.banner}>
          <View style={styles.bannerContent}>
            <Text style={styles.bannerTitle}>Rescue today</Text>
            <Text style={styles.bannerSub}>Save 40–70%{'\n'}on local surplus.</Text>
            <TouchableOpacity style={styles.bannerBtn} onPress={() => router.push('/(tabs)/explore')}>
              <Text style={styles.bannerBtnText}>View deals</Text>
            </TouchableOpacity>
          </View>
          <BrandLogo size={68} />
        </View>

        {/* Fresh finds */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Fresh finds near you</Text>
        </View>
        {listings.length === 0 ? (
          <Text style={styles.emptyText}>No food available right now. Pull to refresh!</Text>
        ) : (
          <FlatList data={listings.slice(0, 5)} renderItem={renderFoodCard}
            keyExtractor={(item) => String(item.id)} scrollEnabled={false} />
        )}

        <View style={{ height: 20 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function getCatIcon(c) {
  const m = { 'Bakery & Cafe': 'cafe-outline', 'Meals': 'restaurant-outline', 'Groceries': 'basket-outline', 'Snacks': 'fast-food-outline', 'Drinks': 'beer-outline' };
  return m[c] || 'nutrition-outline';
}
function fmtTime(t) {
  if (!t) return '';
  const [h, m] = t.split(':').map(Number);
  const p = h >= 12 ? 'PM' : 'AM';
  return `${h > 12 ? h - 12 : h || 12}${m ? ':' + String(m).padStart(2, '0') : ''} ${p}`;
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 12, color: Colors.muted, fontSize: 16 },
  topRow: { flexDirection: 'row', alignItems: 'center', marginHorizontal: Spacing.base, marginTop: Spacing.sm, gap: 8 },
  locationBar: { flex: 1, flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.base, paddingVertical: Spacing.md, backgroundColor: Colors.white, borderRadius: BorderRadius.sm, ...Shadows.card },
  locationText: { flex: 1, marginLeft: 8, fontSize: 15, fontWeight: '600', color: Colors.ink },
  notifBtn: { width: 46, height: 46, borderRadius: BorderRadius.sm, backgroundColor: Colors.white, justifyContent: 'center', alignItems: 'center', ...Shadows.card },
  notifBadge: { position: 'absolute', top: 4, right: 4, minWidth: 18, height: 18, borderRadius: 9, backgroundColor: Colors.error, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 4 },
  notifBadgeText: { color: Colors.white, fontSize: 10, fontWeight: '700' },
  searchBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.base, paddingVertical: Spacing.md, marginHorizontal: Spacing.base, marginTop: Spacing.md, backgroundColor: Colors.white, borderRadius: BorderRadius.sm, borderWidth: 1, borderColor: Colors.line },
  searchText: { marginLeft: 8, fontSize: 15, color: Colors.muted },
  catScroll: { marginTop: Spacing.md },
  catContainer: { paddingHorizontal: Spacing.base, gap: 8 },
  catPill: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: Colors.white, borderWidth: 1, borderColor: Colors.line },
  catPillActive: { backgroundColor: Colors.primaryGreen, borderColor: Colors.primaryGreen },
  catText: { fontSize: 14, color: Colors.muted, fontWeight: '500' },
  catTextActive: { color: Colors.white },
  banner: { flexDirection: 'row', alignItems: 'center', marginHorizontal: Spacing.base, marginTop: Spacing.base, backgroundColor: Colors.primaryGreen, borderRadius: BorderRadius.sm, padding: Spacing.base, ...Shadows.card },
  bannerContent: { flex: 1 },
  bannerTitle: { fontSize: 20, fontWeight: '700', color: Colors.white, marginBottom: 4 },
  bannerSub: { fontSize: 14, color: Colors.pale, marginBottom: Spacing.sm, lineHeight: 20 },
  bannerBtn: { backgroundColor: Colors.orange, paddingHorizontal: 16, paddingVertical: 8, borderRadius: BorderRadius.sm, alignSelf: 'flex-start' },
  bannerBtnText: { color: Colors.white, fontWeight: '600', fontSize: 14 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: Spacing.base, marginTop: Spacing.lg, marginBottom: Spacing.sm },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: Colors.ink },
  seeAll: { fontSize: 14, color: Colors.primaryGreen, fontWeight: '600' },
  emptyText: { textAlign: 'center', color: Colors.muted, padding: Spacing.lg },
  foodCard: { backgroundColor: Colors.white, borderRadius: BorderRadius.sm, marginHorizontal: Spacing.base, marginBottom: Spacing.md, overflow: 'hidden', ...Shadows.card },
  foodImage: { height: 190, width: '100%', backgroundColor: Colors.pale, justifyContent: 'center', alignItems: 'center', overflow: 'hidden' },
  foodImageContent: { width: '100%', height: '100%' },
  badge: { position: 'absolute', top: 8, left: 8, backgroundColor: Colors.orange, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  badgeText: { color: Colors.white, fontSize: 11, fontWeight: '700' },
  foodInfo: { padding: Spacing.md },
  foodName: { fontSize: 16, fontWeight: '600', color: Colors.ink },
  foodStore: { fontSize: 13, color: Colors.muted, marginTop: 2 },
  priceRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  price: { fontSize: 17, fontWeight: '700', color: Colors.primaryGreen },
  origPrice: { fontSize: 13, color: Colors.muted, textDecorationLine: 'line-through' },
  freeLabel: { fontSize: 14, fontWeight: '700', color: Colors.primaryGreen },
  infoText: { fontSize: 12, color: Colors.orange, fontWeight: '600', marginTop: 2 },
  pickupText: { fontSize: 12, color: Colors.muted, marginTop: 2, lineHeight: 16 },
  reserveBtn: { backgroundColor: Colors.primaryGreen, borderRadius: BorderRadius.sm, paddingVertical: 8, alignItems: 'center', marginTop: Spacing.sm },
  reserveBtnText: { color: Colors.white, fontSize: 14, fontWeight: '600' },
  storeCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.white, marginHorizontal: Spacing.base, marginBottom: Spacing.sm, padding: Spacing.md, borderRadius: BorderRadius.sm, ...Shadows.card },
  storeIcon: { width: 44, height: 44, borderRadius: 22, backgroundColor: Colors.pale, justifyContent: 'center', alignItems: 'center', marginRight: Spacing.md },
  storeName: { fontSize: 15, fontWeight: '600', color: Colors.ink },
  storeInfo: { fontSize: 13, color: Colors.muted, marginTop: 2 },
});
