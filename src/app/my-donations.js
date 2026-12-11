import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Spacing, BorderRadius, Shadows } from '../constants/theme';
import { useAuth } from '../contexts/AuthContext';
import { getSellerDonations, getUserDonationClaims } from '../database/database';
import { Ionicons } from '@expo/vector-icons';

export default function MyDonationsScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [tab, setTab] = useState('donated');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        if (tab === 'donated') setItems(await getSellerDonations(user?.id));
        else setItems(await getUserDonationClaims(user?.id));
      } catch(e) { console.error(e); }
      finally { setLoading(false); }
    })();
  }, [tab, user]);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.headerBar}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}><Ionicons name="arrow-back" size={24} color={Colors.ink} /></TouchableOpacity>
        <Text style={styles.headerTitle}>My donations</Text>
        <View style={{ width: 40 }} />
      </View>
      <View style={styles.tabRow}>
        {['donated', 'claimed'].map(t => (
          <TouchableOpacity key={t} style={[styles.tab, tab === t && styles.tabActive]} onPress={() => setTab(t)}>
            <Text style={[styles.tabText, tab === t && styles.tabTextActive]}>{t === 'donated' ? 'Donated' : 'Claimed'}</Text>
          </TouchableOpacity>
        ))}
      </View>
      {loading ? <ActivityIndicator size="large" color={Colors.primaryGreen} style={{ marginTop: 32 }} /> :
        items.length === 0 ? (
          <View style={styles.empty}><Ionicons name="heart-outline" size={48} color={Colors.muted} /><Text style={styles.emptyText}>No {tab} donations yet</Text></View>
        ) : (
          <FlatList data={items} keyExtractor={(_, i) => String(i)} contentContainerStyle={{ paddingBottom: 20 }}
            renderItem={({ item }) => (
              <View style={styles.card}>
                <View style={styles.cardIcon}><Ionicons name="gift-outline" size={24} color={Colors.primaryGreen} /></View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.cardName}>{item.name}</Text>
                  <Text style={styles.cardSub}>{item.category} · {item.storeName || ''}</Text>
                  {item.pickupInfo && <Text style={styles.cardInfo}>{item.pickupInfo}</Text>}
                  <Text style={styles.cardDate}>{tab === 'donated' ? `Qty: ${item.quantityAvailable}/${item.quantityTotal}` : `Qty: ${item.quantity}`}</Text>
                </View>
              </View>
            )} />
        )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  headerBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.base, paddingVertical: Spacing.sm },
  backBtn: { width: 40, height: 40, justifyContent: 'center' },
  headerTitle: { flex: 1, textAlign: 'center', fontSize: 17, fontWeight: '600', color: Colors.ink },
  tabRow: { flexDirection: 'row', marginHorizontal: Spacing.base, marginTop: Spacing.sm, backgroundColor: Colors.white, borderRadius: BorderRadius.sm, padding: 4, ...Shadows.card },
  tab: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 10 },
  tabActive: { backgroundColor: Colors.primaryGreen },
  tabText: { fontSize: 14, fontWeight: '600', color: Colors.muted },
  tabTextActive: { color: Colors.white },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyText: { fontSize: 15, color: Colors.muted, marginTop: 8 },
  card: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.white, marginHorizontal: Spacing.base, marginTop: Spacing.sm, padding: Spacing.md, borderRadius: BorderRadius.sm, ...Shadows.card },
  cardIcon: { width: 44, height: 44, borderRadius: 22, backgroundColor: Colors.pale, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  cardName: { fontSize: 15, fontWeight: '600', color: Colors.ink },
  cardSub: { fontSize: 13, color: Colors.muted },
  cardInfo: { fontSize: 12, color: Colors.primaryGreen, marginTop: 2 },
  cardDate: { fontSize: 12, color: Colors.muted, marginTop: 2 },
});
