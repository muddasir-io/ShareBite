import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Spacing, BorderRadius, Shadows } from '../constants/theme';
import { useAuth } from '../contexts/AuthContext';
import { getSavedStores, removeSavedStore } from '../database/database';
import { Ionicons } from '@expo/vector-icons';
import Button from '../components/Button';

export default function SavedStoresScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => { try { setStores(await getSavedStores(user?.id)); } catch(e){} finally { setLoading(false); } };
  useEffect(() => { load(); }, [user]);

  const handleRemove = (name) => {
    Alert.alert('Remove Store', `Remove ${name} from saved?`, [
      { text: 'Cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: async () => {
          const prevStores = stores;
          // Optimistic removal
          setStores((current) => current.filter((s) => s.storeName !== name));
          try {
            await removeSavedStore(user?.id, name);
          } catch (error) {
            // Roll back on failure
            setStores(prevStores);
            Alert.alert('Remove failed', error.message || 'Could not remove store.');
          }
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.headerBar}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}><Ionicons name="arrow-back" size={24} color={Colors.ink} /></TouchableOpacity>
        <Text style={styles.headerTitle}>Saved stores</Text>
        <View style={{ width: 40 }} />
      </View>
      {!user ? <View style={styles.empty}><Ionicons name="lock-closed-outline" size={42} color={Colors.muted} /><Text style={styles.emptyText}>Sign in to view your saved stores.</Text><Button title="Login" onPress={() => router.push('/(auth)/login')} /></View> : loading ? <ActivityIndicator size="large" color={Colors.primaryGreen} style={{ marginTop: 32 }} /> :
        stores.length === 0 ? (
          <View style={styles.empty}><Ionicons name="bookmark-outline" size={48} color={Colors.muted} /><Text style={styles.emptyText}>No saved stores yet</Text></View>
        ) : (
          <FlatList data={stores} keyExtractor={(_, i) => String(i)} contentContainerStyle={{ paddingBottom: 20 }}
            renderItem={({ item }) => (
              <View style={styles.card}>
                <View style={styles.icon}><Ionicons name="storefront-outline" size={22} color={Colors.primaryGreen} /></View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.name}>{item.storeName}</Text>
                  <Text style={styles.info}>{item.storeDistance} · {item.storeRating} ★</Text>
                </View>
                <TouchableOpacity onPress={() => handleRemove(item.storeName)}><Ionicons name="bookmark" size={22} color={Colors.orange} /></TouchableOpacity>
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
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyText: { fontSize: 15, color: Colors.muted, marginTop: 8 },
  card: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.white, marginHorizontal: Spacing.base, marginTop: Spacing.sm, padding: Spacing.md, borderRadius: BorderRadius.sm, ...Shadows.card },
  icon: { width: 44, height: 44, borderRadius: 22, backgroundColor: Colors.pale, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  name: { fontSize: 15, fontWeight: '600', color: Colors.ink },
  info: { fontSize: 13, color: Colors.muted, marginTop: 2 },
});
