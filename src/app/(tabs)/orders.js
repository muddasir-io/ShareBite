import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, RefreshControl, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Spacing, BorderRadius, Shadows } from '../../constants/theme';
import { useAuth } from '../../contexts/AuthContext';
import { getUserReservations, updateReservationDetails, deleteReservation } from '../../database/database';
import { Ionicons } from '@expo/vector-icons';
import Button from '../../components/Button';
import EditOrderModal from '../../components/EditOrderModal';
import { getOrderCountdown } from '../../utils/orderTimer';

export default function OrdersScreen() {
  const router = useRouter();
  const { user, isGuest } = useAuth();
  const [tab, setTab] = useState('active');
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [editingOrder, setEditingOrder] = useState(null);
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    if (tab !== 'active' || orders.length === 0) return;
    const iv = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(iv);
  }, [tab, orders.length]);

  const handleSaveEdit = async (updates) => {
    if (!editingOrder) return;
    const target = editingOrder;
    const prevOrders = orders;
    setEditingOrder(null);
    setOrders((curr) =>
      curr.map((o) => (o.orderId === target.orderId ? { ...o, ...updates } : o))
    );
    try {
      await updateReservationDetails(target.orderId, updates);
      await loadOrders();
    } catch (err) {
      setOrders(prevOrders);
      Alert.alert('Update failed', err.message || 'Could not update order.');
    }
  };

  const handleDeleteOrder = (item) => {
    Alert.alert(
      'Delete Order',
      `Are you sure you want to delete order #${item.orderId}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const prevOrders = orders;
            setOrders((curr) => curr.filter((o) => o.orderId !== item.orderId));
            try {
              await deleteReservation(item.orderId);
            } catch (err) {
              setOrders(prevOrders);
              Alert.alert('Delete failed', err.message || 'Could not delete order.');
            }
          },
        },
      ]
    );
  };

  const loadOrders = useCallback(async () => {
    if (!user) { setLoading(false); return; }
    try {
      const data = await getUserReservations(user.id, tab);
      setOrders(data || []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); setRefreshing(false); }
  }, [user, tab]);

  useEffect(() => { setLoading(true); loadOrders(); }, [loadOrders]);

  const fmtTime = (t) => {
    if (!t) return '';
    const [h] = t.split(':').map(Number);
    return `${h > 12 ? h - 12 : h || 12} ${h >= 12 ? 'PM' : 'AM'}`;
  };

  const statusColor = (s) => {
    if (s === 'placed' || s === 'preparing') return Colors.orange;
    if (s === 'ready') return Colors.primaryGreen;
    if (s === 'collected') return Colors.supportingGreen;
    return Colors.muted;
  };

  if (isGuest || !user) {
    return (
      <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
        <Text style={styles.header}>My orders</Text>
        <View style={styles.emptyView}>
          <Ionicons name="log-in-outline" size={48} color={Colors.muted} />
          <Text style={styles.emptyTitle}>Login Required</Text>
          <Text style={styles.emptyText}>Please log in to see your orders.</Text>
          <Button title="Login" onPress={() => router.push('/(auth)/login')} style={{ marginTop: 16, width: 200 }} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <Text style={styles.header}>My orders</Text>
      {/* Tabs */}
      <View style={styles.tabRow}>
        {['active', 'history'].map((t) => (
          <TouchableOpacity key={t} style={[styles.tab, tab === t && styles.tabActive]} onPress={() => setTab(t)}>
            <Text style={[styles.tabText, tab === t && styles.tabTextActive]}>{t === 'active' ? 'Active' : 'History'}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {loading ? (
        <View style={styles.loadingView}><ActivityIndicator size="large" color={Colors.primaryGreen} /></View>
      ) : orders.length === 0 ? (
        <View style={styles.emptyView}>
          <Ionicons name="receipt-outline" size={56} color={Colors.muted} />
          <Text style={styles.emptyTitle}>No Orders Yet</Text>
          <Text style={styles.emptyText}>Your food reservations will appear here. Discover something delicious today!</Text>
          <Button title="Explore Food" onPress={() => router.push('/(tabs)/explore')} style={{ marginTop: 16, width: 200 }} />
        </View>
      ) : (
        <FlatList data={orders} keyExtractor={(i) => String(i.id)}
          contentContainerStyle={{ paddingBottom: 20 }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadOrders(); }} />}
          ListFooterComponent={tab === 'active' ? (
            <View style={styles.qrBanner}>
              <Ionicons name="qr-code-outline" size={24} color={Colors.primaryGreen} />
              <View style={{ marginLeft: 12, flex: 1 }}>
                <Text style={styles.qrTitle}>Bring your reservation</Text>
                <Text style={styles.qrSub}>Show your pickup QR at the store.</Text>
              </View>
            </View>
          ) : null}
          renderItem={({ item }) => {
            const timer = tab === 'active' ? getOrderCountdown(item.createdAt, nowMs) : null;
            return (
              <TouchableOpacity style={styles.orderCard} onPress={() => router.push(`/order-tracking?orderId=${item.orderId}`)}>
                <View style={styles.orderImage}><Ionicons name="fast-food-outline" size={28} color={Colors.primaryGreen} /></View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.orderName}>{item.foodName}</Text>
                  <Text style={styles.orderStore}>{item.storeName} · Qty: {item.quantity}</Text>
                  <View style={styles.priceRow}>
                    <Text style={styles.price}>Rs. {item.totalPrice ?? item.discountedPrice}</Text>
                    {item.originalPrice > 0 && <Text style={styles.origPrice}> Rs. {item.originalPrice}</Text>}
                  </View>
                  <View style={styles.statusRow}>
                    <View style={[styles.statusBadge, { backgroundColor: statusColor(item.status) + '20' }]}>
                      <Text style={[styles.statusText, { color: statusColor(item.status) }]}>{item.status}</Text>
                    </View>
                    {item.discount > 0 && <Text style={styles.savingText}>Save {item.discount}%</Text>}
                  </View>
                  {timer && (
                    <Text style={[styles.timerText, timer.expired && styles.timerExpired]}>
                      {timer.expired ? '45m elapsed — tap to confirm or cancel' : `Pickup timer: ${timer.label} left`}
                    </Text>
                  )}
                  <Text style={styles.pickupText}>Pickup today {fmtTime(item.pickupTimeEnd)}</Text>
                </View>
                <View style={styles.cardRight}>
                  <View style={styles.iconActions}>
                    {tab === 'active' && (
                      <TouchableOpacity
                        style={styles.iconBtn}
                        onPress={() => setEditingOrder(item)}
                        accessibilityLabel="Edit order"
                      >
                        <Ionicons name="create-outline" size={16} color={Colors.primaryGreen} />
                      </TouchableOpacity>
                    )}
                    <TouchableOpacity
                      style={[styles.iconBtn, styles.deleteBtn]}
                      onPress={() => handleDeleteOrder(item)}
                      accessibilityLabel="Delete order"
                    >
                      <Ionicons name="trash-outline" size={16} color={Colors.error} />
                    </TouchableOpacity>
                  </View>
                  {tab === 'active' && (
                    <TouchableOpacity style={styles.trackBtn} onPress={() => router.push(`/order-tracking?orderId=${item.orderId}`)}>
                      <Text style={styles.trackBtnText}>Track</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </TouchableOpacity>
            );
          }} />
      )}
      <EditOrderModal
        visible={!!editingOrder}
        order={editingOrder}
        onClose={() => setEditingOrder(null)}
        onSave={handleSaveEdit}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { fontSize: 24, fontWeight: '700', color: Colors.ink, paddingHorizontal: Spacing.base, paddingTop: Spacing.sm },
  tabRow: { flexDirection: 'row', marginHorizontal: Spacing.base, marginTop: Spacing.sm, backgroundColor: Colors.white, borderRadius: BorderRadius.sm, padding: 4, ...Shadows.card },
  tab: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 10 },
  tabActive: { backgroundColor: Colors.primaryGreen },
  tabText: { fontSize: 14, fontWeight: '600', color: Colors.muted },
  tabTextActive: { color: Colors.white },
  loadingView: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyView: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32 },
  emptyTitle: { fontSize: 18, fontWeight: '600', color: Colors.ink, marginTop: 12 },
  emptyText: { fontSize: 14, color: Colors.muted, textAlign: 'center', marginTop: 4, lineHeight: 20 },
  orderCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.white, marginHorizontal: Spacing.base, marginTop: Spacing.sm, padding: Spacing.md, borderRadius: BorderRadius.sm, ...Shadows.card },
  orderImage: { width: 56, height: 56, borderRadius: 12, backgroundColor: Colors.pale, justifyContent: 'center', alignItems: 'center', marginRight: Spacing.md },
  orderName: { fontSize: 15, fontWeight: '600', color: Colors.ink },
  orderStore: { fontSize: 13, color: Colors.muted },
  priceRow: { flexDirection: 'row', alignItems: 'center', marginTop: 2 },
  price: { fontSize: 15, fontWeight: '700', color: Colors.primaryGreen },
  origPrice: { fontSize: 12, color: Colors.muted, textDecorationLine: 'line-through' },
  statusRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4, gap: 8 },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8 },
  statusText: { fontSize: 11, fontWeight: '600', textTransform: 'capitalize' },
  savingText: { fontSize: 11, color: Colors.orange, fontWeight: '600' },
  pickupText: { fontSize: 11, color: Colors.muted, marginTop: 2 },
  timerText: { fontSize: 11, color: Colors.orange, fontWeight: '700', marginTop: 3 },
  timerExpired: { color: Colors.error },
  cardRight: { alignItems: 'flex-end', gap: 8 },
  iconActions: { flexDirection: 'row', gap: 6 },
  iconBtn: { width: 30, height: 30, borderRadius: 8, backgroundColor: Colors.pale, justifyContent: 'center', alignItems: 'center' },
  deleteBtn: { backgroundColor: Colors.error + '15' },
  trackBtn: { backgroundColor: Colors.primaryGreen, paddingHorizontal: 16, paddingVertical: 8, borderRadius: BorderRadius.sm },
  trackBtnText: { color: Colors.white, fontSize: 13, fontWeight: '600' },
  qrBanner: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.pale, marginHorizontal: Spacing.base, marginTop: Spacing.base, padding: Spacing.base, borderRadius: BorderRadius.sm },
  qrTitle: { fontSize: 14, fontWeight: '600', color: Colors.ink },
  qrSub: { fontSize: 12, color: Colors.muted },
});
