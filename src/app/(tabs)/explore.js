import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, ActivityIndicator, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Spacing, BorderRadius, Shadows } from '../../constants/theme';
import { getFoodListings } from '../../database/database';
import { useAuth } from '../../contexts/AuthContext';
import LazyImage from '../../components/LazyImage';
import { Ionicons } from '@expo/vector-icons';

const CATEGORIES = ['All', 'Meals', 'Snacks', 'Drinks', 'Bakery & Cafe', 'Groceries'];

export default function ExploreScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const isSeller = user?.role === 'seller' || user?.role === 'both';
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async (forceRefresh = false) => {
    try {
      const data = await getFoodListings(category === 'All' ? null : category, search || null, { forceRefresh });
      setListings(data || []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); setRefreshing(false); }
  }, [category, search]);

  useEffect(() => { setLoading(true); loadData(false); }, [loadData]);

  const fmtTime = (t) => {
    if (!t) return '';
    const [h, m] = t.split(':').map(Number);
    return `${h > 12 ? h - 12 : h || 12}${m ? ':' + String(m).padStart(2, '0') : ''} ${h >= 12 ? 'PM' : 'AM'}`;
  };

  const renderItem = ({ item, index }) => {
    const isDonation = item.isFreedonation === 1 || item.discountedPrice === 0;
    return (
      <TouchableOpacity style={styles.card} onPress={() => router.push(`/product-details?id=${item.id}`)} activeOpacity={0.7}>
        <View style={styles.cardImage}>
          <LazyImage
            uri={item.imageUrl}
            width="100%"
            height={190}
            resizeMode="contain"
            lazy={index >= 2}
            placeholder={<Ionicons name="nutrition-outline" size={32} color={Colors.primaryGreen} />}
          />
          {isDonation && <View style={[styles.badge, { backgroundColor: Colors.primaryGreen }]}><Text style={styles.badgeText}>FREE DONATION</Text></View>}
          {!isDonation && item.discount > 0 && <View style={styles.badge}><Text style={styles.badgeText}>{item.discount}% OFF</Text></View>}
        </View>
        <View style={styles.cardBody}>
          <Text style={styles.cardTitle} numberOfLines={1}>{item.name}</Text>
          <Text style={styles.cardSub}>{item.storeName} · {item.storeDistance}</Text>
          <View style={styles.priceRow}>
            {isDonation ? <Text style={styles.freeTag}>FREE DONATION</Text> : (
              <><Text style={styles.price}>Rs. {item.discountedPrice}</Text><Text style={styles.origPrice}> Rs. {item.originalPrice}</Text></>
            )}
          </View>
          <Text style={styles.meta}>{item.quantityAvailable} left · Save {item.discount}%</Text>
          <Text style={styles.pickup}>Pickup today{'\n'}{fmtTime(item.pickupTimeStart)}–{fmtTime(item.pickupTimeEnd)}</Text>
          <TouchableOpacity
            style={[
              styles.actionBtn,
              !isSeller && isDonation && { backgroundColor: Colors.orange },
              isSeller && { backgroundColor: Colors.pale },
            ]}
            onPress={() => router.push(`/product-details?id=${item.id}`)}>
            <Text style={[styles.actionBtnText, isSeller && { color: Colors.primaryGreen }]}>
              {isSeller ? 'View details' : (isDonation ? 'Claim free' : 'Reserve')}
            </Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <Text style={styles.header}>Explore</Text>
      {/* Search */}
      <View style={styles.searchBar}>
        <Ionicons name="search-outline" size={20} color={Colors.muted} />
        <TextInput style={styles.searchInput} placeholder="Search food..." placeholderTextColor={Colors.muted}
          value={search} onChangeText={setSearch} returnKeyType="search" />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch('')}><Ionicons name="close-circle" size={18} color={Colors.muted} /></TouchableOpacity>
        )}
      </View>
      {/* Categories */}
      <FlatList horizontal data={CATEGORIES} keyExtractor={(i) => i} showsHorizontalScrollIndicator={false}
        style={styles.catScroll}
        contentContainerStyle={styles.catList}
        renderItem={({ item }) => (
          <TouchableOpacity style={[styles.catPill, category === item && styles.catActive]} onPress={() => setCategory(item)}>
            <Text style={[styles.catText, category === item && styles.catTextActive]}>{item}</Text>
          </TouchableOpacity>
        )} />
      {/* Content */}
      {loading ? (
        <View style={styles.loadingView}>
          <ActivityIndicator size="large" color={Colors.primaryGreen} />
          <Text style={styles.loadingText}>Finding fresh deals near you...</Text>
        </View>
      ) : listings.length === 0 ? (
        <View style={styles.emptyView}>
          <Ionicons name="search" size={48} color={Colors.muted} />
          <Text style={styles.emptyTitle}>No results</Text>
          <Text style={styles.emptyText}>Try a different search or category.</Text>
        </View>
      ) : (
        <FlatList data={listings} renderItem={renderItem} keyExtractor={(i) => String(i.id)}
          initialNumToRender={4}
          maxToRenderPerBatch={4}
          windowSize={5}
          removeClippedSubviews
          contentContainerStyle={{ paddingBottom: 20 }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadData(true); }} tintColor={Colors.primaryGreen} />} />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { fontSize: 24, fontWeight: '700', color: Colors.ink, paddingHorizontal: Spacing.base, paddingTop: Spacing.sm },
  searchBar: { flexDirection: 'row', alignItems: 'center', marginHorizontal: Spacing.base, marginTop: Spacing.sm, backgroundColor: Colors.white, borderRadius: BorderRadius.sm, borderWidth: 1, borderColor: Colors.line, paddingHorizontal: Spacing.md },
  searchInput: { flex: 1, paddingVertical: 10, fontSize: 15, color: Colors.ink, marginLeft: 8 },
  catScroll: { flexGrow: 0, flexShrink: 0 },
  catList: { paddingHorizontal: Spacing.base, paddingVertical: Spacing.sm, gap: 8, alignItems: 'center' },
  catPill: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, backgroundColor: Colors.white, borderWidth: 1, borderColor: Colors.line, alignSelf: 'center' },
  catActive: { backgroundColor: Colors.primaryGreen, borderColor: Colors.primaryGreen },
  catText: { fontSize: 13, color: Colors.muted, fontWeight: '500' },
  catTextActive: { color: Colors.white },
  loadingView: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 12, color: Colors.muted, fontSize: 15 },
  emptyView: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32 },
  emptyTitle: { fontSize: 18, fontWeight: '600', color: Colors.ink, marginTop: 12 },
  emptyText: { fontSize: 14, color: Colors.muted, marginTop: 4 },
  card: { backgroundColor: Colors.white, borderRadius: BorderRadius.sm, marginHorizontal: Spacing.base, marginBottom: Spacing.md, overflow: 'hidden', ...Shadows.card },
  cardImage: { height: 190, width: '100%', backgroundColor: Colors.pale, justifyContent: 'center', alignItems: 'center', overflow: 'hidden' },
  cardImageContent: { width: '100%', height: '100%' },
  badge: { position: 'absolute', top: 8, left: 8, backgroundColor: Colors.orange, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  badgeText: { color: Colors.white, fontSize: 11, fontWeight: '700' },
  cardBody: { padding: Spacing.md },
  cardTitle: { fontSize: 16, fontWeight: '600', color: Colors.ink },
  cardSub: { fontSize: 13, color: Colors.muted, marginTop: 2 },
  priceRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  price: { fontSize: 17, fontWeight: '700', color: Colors.primaryGreen },
  origPrice: { fontSize: 13, color: Colors.muted, textDecorationLine: 'line-through' },
  freeTag: { fontSize: 14, fontWeight: '700', color: Colors.primaryGreen },
  meta: { fontSize: 12, color: Colors.orange, fontWeight: '600', marginTop: 2 },
  pickup: { fontSize: 12, color: Colors.muted, marginTop: 2, lineHeight: 16 },
  actionBtn: { backgroundColor: Colors.primaryGreen, borderRadius: BorderRadius.sm, paddingVertical: 8, alignItems: 'center', marginTop: 8 },
  actionBtnText: { color: Colors.white, fontSize: 14, fontWeight: '600' },
});
