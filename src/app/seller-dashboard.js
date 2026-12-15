import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Spacing, BorderRadius, Shadows } from '../constants/theme';
import { useAuth } from '../contexts/AuthContext';
import { getSellerListings, getSellerReservations, getSellerDonations, updateReservationStatus, updateReservationDetails, deleteReservation, deleteListing } from '../database/database';
import { Ionicons } from '@expo/vector-icons';
import Button from '../components/Button';
import EditOrderModal from '../components/EditOrderModal';

export default function SellerDashboardScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [listings, setListings] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingOrder, setEditingOrder] = useState(null);

  const load = useCallback(async () => {
    try {
      const id = user?.id;
      const [l, r, d] = await Promise.all([getSellerListings(id), getSellerReservations(id), getSellerDonations(id)]);
      setListings(l || []); setReservations(r || []); setDonations(d || []);
    } catch(e) { console.error(e); }
    finally { setLoading(false); }
  }, [user]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const handleDelete = (item) => {
    Alert.alert(
      'Delete Listing',
      `Are you sure you want to delete "${item.name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const prevListings = listings;
            setListings((curr) => curr.filter((l) => l.id !== item.id));
            try {
              await deleteListing(item.id);
            } catch (e) {
              setListings(prevListings);
              Alert.alert('Error', e.message || 'Could not delete listing.');
            }
          },
        },
      ]
    );
  };

  const updateStatus = async (orderId, status) => {
    const prevReservations = reservations;
    setReservations((curr) =>
      curr.map((r) => (r.orderId === orderId ? { ...r, status } : r))
    );
    try {
      await updateReservationStatus(orderId, status);
      Alert.alert('Updated', `Order status updated to ${status}. Buyer has been notified.`);
    } catch (e) {
      setReservations(prevReservations);
      Alert.alert('Error', e.message);
    }
  };

  const handleSaveOrderEdit = async (updates) => {
    if (!editingOrder) return;
    const target = editingOrder;
    const prevReservations = reservations;
    setEditingOrder(null);
    setReservations((curr) =>
      curr.map((r) => (r.orderId === target.orderId ? { ...r, ...updates } : r))
    );
    try {
      await updateReservationDetails(target.orderId, updates);
      await load();
    } catch (e) {
      setReservations(prevReservations);
      Alert.alert('Update failed', e.message || 'Could not update order.');
    }
  };

  const handleDeleteOrder = (item) => {
    Alert.alert(
      'Delete Order',
      `Delete reservation #${item.orderId} for "${item.foodName}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const prevReservations = reservations;
            setReservations((curr) => curr.filter((r) => r.orderId !== item.orderId));
            try {
              await deleteReservation(item.orderId);
            } catch (e) {
              setReservations(prevReservations);
              Alert.alert('Delete failed', e.message || 'Could not delete order.');
            }
          },
        },
      ]
    );
  };

  if (loading) return <SafeAreaView style={styles.container}><View style={styles.center}><ActivityIndicator size="large" color={Colors.primaryGreen} /></View></SafeAreaView>;

  const activeListings = listings.filter(l => l.isActive);
  const activeReservations = reservations.filter(r => !['collected', 'cancelled'].includes(r.status));

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.headerBar}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}><Ionicons name="arrow-back" size={24} color={Colors.ink} /></TouchableOpacity>
        <Text style={styles.headerTitle}>Seller Dashboard</Text>
        <View style={{ width: 40 }} />
      </View>
      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Stats */}
        <View style={styles.statsRow}>
          <View style={[styles.statCard, { backgroundColor: Colors.primaryGreen }]}>
            <Text style={styles.statNum}>{activeListings.length}</Text><Text style={styles.statLabel}>Active Listings</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: Colors.orange }]}>
            <Text style={styles.statNum}>{activeReservations.length}</Text><Text style={styles.statLabel}>Reservations</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: '#3498db' }]}>
            <Text style={styles.statNum}>{donations.length}</Text><Text style={styles.statLabel}>Donations</Text>
          </View>
        </View>

        {/* Add Food Button */}
        <Button title="+ Add Food Listing" onPress={() => router.push('/add-food')} style={{ marginBottom: Spacing.base }} />

        {/* My Listings */}
        <Text style={styles.sectionTitle}>My Listings</Text>
        {activeListings.length === 0 ? <Text style={styles.emptyText}>No listings yet. Add your first food listing!</Text> :
          activeListings.map((item) => (
            <View key={item.id} style={styles.listingCard}>
              <View style={{ flex: 1 }}>
                <Text style={styles.listingName}>{item.name}</Text>
                <Text style={styles.listingInfo}>
                  {item.isDonation ? 'FREE' : `Rs. ${item.discountedPrice}`} · {item.quantityAvailable}/{item.quantityTotal} left
                </Text>
              </View>
              <View style={[styles.statusBadge, { backgroundColor: item.quantityAvailable > 0 ? Colors.primaryGreen + '20' : Colors.error + '20' }]}>
                <Text style={{ color: item.quantityAvailable > 0 ? Colors.primaryGreen : Colors.error, fontSize: 11, fontWeight: '600' }}>
                  {item.quantityAvailable > 0 ? 'Active' : 'Sold out'}
                </Text>
              </View>
              <View style={styles.listingActions}>
                <TouchableOpacity
                  style={styles.iconActionBtn}
                  onPress={() => router.push(`/add-food?id=${item.id}`)}
                  accessibilityLabel="Edit listing"
                >
                  <Ionicons name="create-outline" size={18} color={Colors.primaryGreen} />
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.iconActionBtn, styles.deleteActionBtn]}
                  onPress={() => handleDelete(item)}
                  accessibilityLabel="Delete listing"
                >
                  <Ionicons name="trash-outline" size={18} color={Colors.error} />
                </TouchableOpacity>
              </View>
            </View>
          ))
        }

        {/* Recent Reservations */}
        <Text style={styles.sectionTitle}>Recent Reservations</Text>
        {activeReservations.length === 0 ? <Text style={styles.emptyText}>No pending reservations.</Text> :
          activeReservations.slice(0, 10).map((item, i) => {
            const isOwnOrder = item.buyerId && user?.id && item.buyerId === user.id;
            return (
              <View key={item.orderId || i} style={styles.reservationCard}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.listingName}>{item.foodName}</Text>
                  <Text style={styles.listingInfo}>{item.buyerName} · Qty: {item.quantity}</Text>
                  <Text style={[styles.listingInfo, { color: Colors.orange }]}>Status: {item.status}</Text>
                </View>
                <View style={styles.actionBtns}>
                  <View style={styles.listingActions}>
                    <TouchableOpacity
                      style={styles.iconActionBtn}
                      onPress={() => setEditingOrder(item)}
                      accessibilityLabel="Edit reservation"
                    >
                      <Ionicons name="create-outline" size={16} color={Colors.primaryGreen} />
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.iconActionBtn, styles.deleteActionBtn]}
                      onPress={() => handleDeleteOrder(item)}
                      accessibilityLabel="Delete reservation"
                    >
                      <Ionicons name="trash-outline" size={16} color={Colors.error} />
                    </TouchableOpacity>
                  </View>
                  {item.status === 'placed' && (
                    <TouchableOpacity style={styles.actionBtn} onPress={() => updateStatus(item.orderId, 'preparing')}>
                      <Text style={styles.actionBtnText}>Preparing</Text>
                    </TouchableOpacity>
                  )}
                  {item.status === 'preparing' && (
                    <TouchableOpacity style={styles.actionBtn} onPress={() => updateStatus(item.orderId, 'ready')}>
                      <Text style={styles.actionBtnText}>Ready</Text>
                    </TouchableOpacity>
                  )}
                  {item.status === 'ready' && !isOwnOrder && (
                    <TouchableOpacity style={[styles.actionBtn, { backgroundColor: Colors.supportingGreen }]} onPress={() => updateStatus(item.orderId, 'collected')}>
                      <Text style={styles.actionBtnText}>Collected</Text>
                    </TouchableOpacity>
                  )}
                  {item.status === 'ready' && isOwnOrder && (
                    <Text style={styles.ownOrderNote}>Cannot collect own order</Text>
                  )}
                </View>
              </View>
            );
          })
        }
        <View style={{ height: 24 }} />
      </ScrollView>
      <EditOrderModal
        visible={!!editingOrder}
        order={editingOrder}
        onClose={() => setEditingOrder(null)}
        onSave={handleSaveOrderEdit}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  headerBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.base, paddingVertical: Spacing.sm },
  backBtn: { width: 40, height: 40, justifyContent: 'center' },
  headerTitle: { flex: 1, textAlign: 'center', fontSize: 17, fontWeight: '600', color: Colors.ink },
  scroll: { padding: Spacing.base },
  statsRow: { flexDirection: 'row', gap: 8, marginBottom: Spacing.base },
  statCard: { flex: 1, padding: Spacing.md, borderRadius: BorderRadius.sm, alignItems: 'center' },
  statNum: { fontSize: 24, fontWeight: '700', color: Colors.white },
  statLabel: { fontSize: 11, color: Colors.white, marginTop: 2 },
  sectionTitle: { fontSize: 17, fontWeight: '600', color: Colors.ink, marginTop: Spacing.base, marginBottom: 8 },
  emptyText: { fontSize: 14, color: Colors.muted, marginBottom: 8 },
  listingCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.white, padding: Spacing.md, borderRadius: BorderRadius.sm, marginBottom: 8, ...Shadows.card },
  listingName: { fontSize: 15, fontWeight: '600', color: Colors.ink },
  listingInfo: { fontSize: 13, color: Colors.muted, marginTop: 2 },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8, marginRight: 8 },
  listingActions: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  iconActionBtn: { width: 34, height: 34, borderRadius: 8, backgroundColor: Colors.pale, justifyContent: 'center', alignItems: 'center' },
  deleteActionBtn: { backgroundColor: Colors.error + '15' },
  reservationCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.white, padding: Spacing.md, borderRadius: BorderRadius.sm, marginBottom: 8, ...Shadows.card },
  actionBtns: { gap: 6, alignItems: 'flex-end' },
  actionBtn: { backgroundColor: Colors.primaryGreen, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  actionBtnText: { color: Colors.white, fontSize: 12, fontWeight: '600' },
  ownOrderNote: { fontSize: 11, color: Colors.error, fontWeight: '600' },
});
