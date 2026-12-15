import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, Alert, Linking } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Spacing, BorderRadius, Shadows } from '../constants/theme';
import { getNearbyStores, getSavedStores, saveStore, removeSavedStore } from '../database/database';
import { useAuth } from '../contexts/AuthContext';
import { Ionicons } from '@expo/vector-icons';

export default function NearbyStoresScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [stores, setStores] = useState([]);
  const [savedNames, setSavedNames] = useState(new Set());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [nearby, saved] = await Promise.all([
          getNearbyStores(),
          user ? getSavedStores(user.id) : Promise.resolve([]),
        ]);
        setStores(nearby || []);
        setSavedNames(new Set((saved || []).map((s) => s.storeName)));
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    })();
  }, [user]);

  const toggleSaveStore = async (item) => {
    if (!user) {
      Alert.alert('Sign in required', 'Sign in to save stores.');
      return;
    }
    const wasSaved = savedNames.has(item.storeName);
    const prevSet = new Set(savedNames);
    const nextSet = new Set(savedNames);
    if (wasSaved) nextSet.delete(item.storeName);
    else nextSet.add(item.storeName);

    // Optimistic UI update
    setSavedNames(nextSet);

    try {
      if (wasSaved) {
        await removeSavedStore(user.id, item.storeName);
      } else {
        await saveStore(user.id, item.storeName, item.storeDistance, item.storeRating);
      }
    } catch (error) {
      // Roll back on failure
      setSavedNames(prevSet);
      Alert.alert('Update failed', error.message || 'Could not update saved store.');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.headerBar}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}><Ionicons name="arrow-back" size={24} color={Colors.ink} /></TouchableOpacity>
        <Text style={styles.headerTitle}>Nearby stores</Text>
        <View style={{ width: 40 }} />
      </View>
      <Text style={styles.sectionTitle}>Stores with active listings</Text>
      {loading ? <ActivityIndicator size="large" color={Colors.primaryGreen} style={{ marginTop: 32 }} /> : (
        <FlatList data={stores} keyExtractor={(_, i) => String(i)} contentContainerStyle={{ paddingBottom: 20 }}
          renderItem={({ item }) => (
            <View style={styles.storeCard}>
              <View style={styles.storeIcon}><Ionicons name="storefront-outline" size={24} color={Colors.primaryGreen} /></View>
              <View style={{ flex: 1 }}>
                <Text style={styles.storeName}>{item.storeName}</Text>
                <Text style={styles.storeInfo}>{item.storeDistance ? `${item.storeDistance} · ` : ''}{item.storeRating ? `${item.storeRating} ★` : (item.latitude != null && item.longitude != null ? 'Location shared' : 'Location not provided')}</Text>
              </View>
              <View style={styles.storeActions}>
                <TouchableOpacity style={styles.saveBtn} onPress={() => toggleSaveStore(item)}>
                  <Ionicons
                    name={savedNames.has(item.storeName) ? 'bookmark' : 'bookmark-outline'}
                    size={18}
                    color={savedNames.has(item.storeName) ? Colors.orange : Colors.primaryGreen}
                  />
                </TouchableOpacity>
                <TouchableOpacity style={styles.dirBtn} onPress={async () => {
                  const query = item.latitude != null && item.longitude != null ? `${item.latitude},${item.longitude}` : encodeURIComponent(item.storeName);
                  const url = `https://www.google.com/maps/search/?api=1&query=${query}`;
                  try { await Linking.openURL(url); } catch (error) { Alert.alert('Unable to open maps', 'Please try again on your device.'); }
                }}><Text style={styles.dirText}>Directions</Text></TouchableOpacity>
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
  sectionTitle: { fontSize: 16, fontWeight: '600', color: Colors.ink, paddingHorizontal: Spacing.base, marginTop: Spacing.sm, marginBottom: 8 },
  storeCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.white, marginHorizontal: Spacing.base, marginBottom: Spacing.sm, padding: Spacing.md, borderRadius: BorderRadius.sm, ...Shadows.card },
  storeIcon: { width: 44, height: 44, borderRadius: 22, backgroundColor: Colors.pale, justifyContent: 'center', alignItems: 'center', marginRight: Spacing.md },
  storeName: { fontSize: 15, fontWeight: '600', color: Colors.ink },
  storeInfo: { fontSize: 13, color: Colors.muted, marginTop: 2 },
  storeActions: { alignItems: 'center', gap: 8 },
  saveBtn: { padding: 7 },
  dirBtn: { borderWidth: 1, borderColor: Colors.primaryGreen, borderRadius: BorderRadius.sm, paddingHorizontal: 12, paddingVertical: 6 },
  dirText: { fontSize: 13, color: Colors.primaryGreen, fontWeight: '500' },
});
