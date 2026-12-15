import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Spacing, BorderRadius, Shadows } from '../constants/theme';
import { getReservationByOrderId, updateReservationDetails, deleteReservation } from '../database/database';
import { useNotifications } from '../contexts/NotificationContext';
import EditOrderModal from '../components/EditOrderModal';
import { getOrderCountdown } from '../utils/orderTimer';
import { Ionicons } from '@expo/vector-icons';

const STEPS = [
  { key: 'placed', label: 'Order placed', icon: 'checkmark-circle' },
  { key: 'preparing', label: 'Preparing food', icon: 'restaurant' },
  { key: 'ready', label: 'Ready for pickup', icon: 'bag-check' },
  { key: 'collected', label: 'Collected', icon: 'checkmark-done-circle' },
];

export default function OrderTrackingScreen() {
  const router = useRouter();
  const { orderId } = useLocalSearchParams();
  const { acknowledgeOrderTimeout, cancelTimedOutOrder } = useNotifications();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [extended, setExtended] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());

  const loadOrder = async () => {
    try { setOrder(await getReservationByOrderId(orderId)); }
    catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { loadOrder(); const iv = setInterval(loadOrder, 15000); return () => clearInterval(iv); }, [orderId]);

  useEffect(() => {
    const iv = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(iv);
  }, []);

  const isActive = order && ['placed', 'preparing', 'ready'].includes(order.status);
  const countdown = order && isActive ? getOrderCountdown(order.createdAt, nowMs) : null;

  const handleSaveEdit = async (updates) => {
    setEditing(false);
    const prevOrder = order;
    setOrder((curr) => (curr ? { ...curr, ...updates } : curr));
    try {
      await updateReservationDetails(order.orderId, updates);
      await loadOrder();
    } catch (err) {
      setOrder(prevOrder);
      Alert.alert('Update failed', err.message || 'Could not update order.');
    }
  };

  const handleDeleteOrder = () => {
    Alert.alert(
      'Delete Order',
      `Are you sure you want to cancel and delete order #${order?.orderId || orderId}?`,
      [
        { text: 'Keep order', style: 'cancel' },
        {
          text: 'Delete order',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteReservation(order?.orderId || orderId);
              router.replace('/(tabs)/orders');
            } catch (err) {
              Alert.alert('Delete failed', err.message || 'Could not delete order.');
            }
          },
        },
      ]
    );
  };

  const currentIdx = order ? STEPS.findIndex(s => s.key === order.status) : 0;
  const history = order ? JSON.parse(order.statusHistory || '[]') : [];

  if (loading) return <SafeAreaView style={styles.container}><View style={styles.center}><ActivityIndicator size="large" color={Colors.primaryGreen} /></View></SafeAreaView>;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.headerBar}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}><Ionicons name="arrow-back" size={24} color={Colors.ink} /></TouchableOpacity>
        <Text style={styles.headerTitle}>Order tracking</Text>
        <View style={{ width: 40 }} />
      </View>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>Track your order</Text>
        <Text style={styles.subtitle}>Your rescued food is getting ready.</Text>

        {/* Live 45-Minute Pickup Timer */}
        {countdown && (
          <View style={[styles.timerCard, countdown.expired && styles.timerCardExpired]}>
            <View style={styles.timerRow}>
              <Ionicons
                name={countdown.expired ? 'alarm' : 'timer-outline'}
                size={22}
                color={countdown.expired ? Colors.error : Colors.orange}
              />
              <View style={{ marginLeft: 10, flex: 1 }}>
                <Text style={[styles.timerTitle, countdown.expired && { color: Colors.error }]}>
                  {countdown.expired ? '45-Minute Pickup Window Elapsed' : `Pickup Timer: ${countdown.label}`}
                </Text>
                <Text style={styles.timerSub}>
                  {countdown.expired
                    ? 'Please let us know if you will still collect this order.'
                    : 'Collect your order within 45 minutes of reserving.'}
                </Text>
              </View>
            </View>
            {countdown.expired && !extended && (
              <View style={styles.timeoutActions}>
                <TouchableOpacity
                  style={styles.collectConfirmBtn}
                  onPress={() => {
                    acknowledgeOrderTimeout(order.orderId);
                    setExtended(true);
                    Alert.alert('Confirmed', 'Thank you! Your order remains active for pickup.');
                  }}
                >
                  <Text style={styles.collectConfirmText}>I will collect it</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.cancelOrderBtn}
                  onPress={async () => {
                    try {
                      await cancelTimedOutOrder(order.orderId);
                      router.replace('/(tabs)/orders');
                    } catch (err) {
                      Alert.alert('Error', err.message || 'Could not cancel order.');
                    }
                  }}
                >
                  <Text style={styles.cancelOrderText}>Don&apos;t want order</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}

        {/* Timeline */}
        <View style={styles.timeline}>
          {STEPS.map((step, i) => {
            const done = i <= currentIdx;
            const active = i === currentIdx;
            const historyItem = history.find(h => h.status === step.key);
            return (
              <View key={step.key} style={styles.timelineItem}>
                <View style={styles.timelineLeft}>
                  <View style={[styles.dot, done && styles.dotDone, active && styles.dotActive]}>
                    {done && <Ionicons name="checkmark" size={14} color={Colors.white} />}
                  </View>
                  {i < STEPS.length - 1 && <View style={[styles.line, done && styles.lineDone]} />}
                </View>
                <View style={styles.timelineContent}>
                  <Text style={[styles.stepLabel, done && styles.stepLabelDone]}>{step.label}</Text>
                  {historyItem && <Text style={styles.stepTime}>{new Date(historyItem.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</Text>}
                </View>
              </View>
            );
          })}
        </View>

        {/* Order ID & QR */}
        <View style={styles.qrCard}>
          <Text style={styles.orderId}>Order ID #{order?.orderId || orderId}</Text>
          <Text style={styles.qrLabel}>Show this QR at pickup</Text>
          <View style={styles.qrPlaceholder}>
            <Ionicons name="qr-code" size={80} color={Colors.primaryGreen} />
            <Text style={styles.qrText}>{order?.orderId || orderId}</Text>
          </View>
        </View>

        {/* Order Info */}
        {order && (
          <View style={styles.infoCard}>
            <Text style={styles.infoName}>{order.foodName}</Text>
            <Text style={styles.infoStore}>{order.storeName} · Qty: {order.quantity}</Text>
            <Text style={styles.infoPrice}>Rs. {order.totalPrice}</Text>
            {isActive && (
              <View style={styles.orderActions}>
                <TouchableOpacity style={styles.editOrderBtn} onPress={() => setEditing(true)}>
                  <Ionicons name="create-outline" size={16} color={Colors.primaryGreen} />
                  <Text style={styles.editOrderText}>Edit order</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.deleteOrderBtn} onPress={handleDeleteOrder}>
                  <Ionicons name="trash-outline" size={16} color={Colors.error} />
                  <Text style={styles.deleteOrderText}>Delete order</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}
      </ScrollView>
      <EditOrderModal
        visible={editing}
        order={order}
        onClose={() => setEditing(false)}
        onSave={handleSaveEdit}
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
  scroll: { padding: Spacing.base, paddingBottom: 32 },
  title: { fontSize: 22, fontWeight: '700', color: Colors.ink },
  subtitle: { fontSize: 15, color: Colors.muted, marginTop: 4, marginBottom: Spacing.lg },
  timeline: { marginBottom: Spacing.lg },
  timelineItem: { flexDirection: 'row', minHeight: 60 },
  timelineLeft: { alignItems: 'center', width: 32 },
  dot: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: Colors.line, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.white },
  dotDone: { backgroundColor: Colors.primaryGreen, borderColor: Colors.primaryGreen },
  dotActive: { borderColor: Colors.orange, backgroundColor: Colors.orange },
  line: { width: 2, flex: 1, backgroundColor: Colors.line },
  lineDone: { backgroundColor: Colors.primaryGreen },
  timelineContent: { marginLeft: 12, flex: 1, paddingBottom: 20 },
  stepLabel: { fontSize: 15, fontWeight: '500', color: Colors.muted },
  stepLabelDone: { color: Colors.ink, fontWeight: '600' },
  stepTime: { fontSize: 12, color: Colors.muted, marginTop: 2 },
  qrCard: { backgroundColor: Colors.white, padding: Spacing.lg, borderRadius: BorderRadius.sm, alignItems: 'center', ...Shadows.card, marginBottom: Spacing.base },
  orderId: { fontSize: 16, fontWeight: '600', color: Colors.ink },
  qrLabel: { fontSize: 13, color: Colors.muted, marginTop: 4, marginBottom: Spacing.base },
  qrPlaceholder: { alignItems: 'center' },
  qrText: { fontSize: 12, color: Colors.muted, marginTop: 4 },
  infoCard: { backgroundColor: Colors.white, padding: Spacing.base, borderRadius: BorderRadius.sm, ...Shadows.card },
  infoName: { fontSize: 16, fontWeight: '600', color: Colors.ink },
  infoStore: { fontSize: 13, color: Colors.muted, marginTop: 2 },
  infoPrice: { fontSize: 18, fontWeight: '700', color: Colors.primaryGreen, marginTop: 4 },
  timerCard: { backgroundColor: Colors.white, padding: Spacing.md, borderRadius: BorderRadius.sm, borderLeftWidth: 4, borderLeftColor: Colors.orange, marginBottom: Spacing.base, ...Shadows.card },
  timerCardExpired: { borderLeftColor: Colors.error, backgroundColor: Colors.error + '10' },
  timerRow: { flexDirection: 'row', alignItems: 'center' },
  timerTitle: { fontSize: 15, fontWeight: '700', color: Colors.ink },
  timerSub: { fontSize: 12, color: Colors.muted, marginTop: 2 },
  timeoutActions: { flexDirection: 'row', gap: 10, marginTop: Spacing.sm },
  collectConfirmBtn: { flex: 1, backgroundColor: Colors.primaryGreen, paddingVertical: 8, borderRadius: 8, alignItems: 'center' },
  collectConfirmText: { color: Colors.white, fontSize: 13, fontWeight: '600' },
  cancelOrderBtn: { flex: 1, backgroundColor: Colors.error + '18', paddingVertical: 8, borderRadius: 8, alignItems: 'center' },
  cancelOrderText: { color: Colors.error, fontSize: 13, fontWeight: '600' },
  orderActions: { flexDirection: 'row', gap: 10, marginTop: Spacing.md, paddingTop: Spacing.sm, borderTopWidth: 1, borderTopColor: Colors.line },
  editOrderBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: Colors.pale, paddingVertical: 8, borderRadius: 8 },
  editOrderText: { color: Colors.primaryGreen, fontSize: 13, fontWeight: '600' },
  deleteOrderBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: Colors.error + '15', paddingVertical: 8, borderRadius: 8 },
  deleteOrderText: { color: Colors.error, fontSize: 13, fontWeight: '600' },
});
