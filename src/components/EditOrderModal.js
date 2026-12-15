import React, { useState } from 'react';
import { View, Text, Modal, StyleSheet, TouchableOpacity, TextInput } from 'react-native';
import { Colors, Spacing, BorderRadius, Shadows } from '../constants/theme';
import { Ionicons } from '@expo/vector-icons';

const PAYMENT_METHODS = ['cash', 'jazzcash', 'easypaisa'];

function EditOrderForm({ order, onClose, onSave }) {
  const [quantity, setQuantity] = useState(() => String(order.quantity || 1));
  const [paymentMethod, setPaymentMethod] = useState(() =>
    String(order.paymentMethod || 'cash').toLowerCase()
  );

  const isFree = Number(order.totalPrice) === 0 && Number(order.discountedPrice || 0) === 0;

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.title}>Edit Order #{order.orderId}</Text>
        <TouchableOpacity onPress={onClose} accessibilityLabel="Close">
          <Ionicons name="close" size={22} color={Colors.ink} />
        </TouchableOpacity>
      </View>

      <Text style={styles.subtitle}>{order.foodName}</Text>

      <Text style={styles.label}>Quantity</Text>
      <View style={styles.qtyRow}>
        <TouchableOpacity
          style={styles.qtyBtn}
          onPress={() => setQuantity((q) => String(Math.max(1, (parseInt(q, 10) || 1) - 1)))}
        >
          <Ionicons name="remove" size={18} color={Colors.ink} />
        </TouchableOpacity>
        <TextInput
          style={styles.qtyInput}
          value={quantity}
          onChangeText={(t) => setQuantity(t.replace(/[^0-9]/g, ''))}
          keyboardType="numeric"
        />
        <TouchableOpacity
          style={styles.qtyBtn}
          onPress={() => setQuantity((q) => String((parseInt(q, 10) || 1) + 1))}
        >
          <Ionicons name="add" size={18} color={Colors.ink} />
        </TouchableOpacity>
      </View>

      {!isFree && (
        <>
          <Text style={styles.label}>Payment method</Text>
          <View style={styles.payRow}>
            {PAYMENT_METHODS.map((m) => (
              <TouchableOpacity
                key={m}
                style={[styles.payPill, paymentMethod === m && styles.payPillActive]}
                onPress={() => setPaymentMethod(m)}
              >
                <Text style={[styles.payText, paymentMethod === m && styles.payTextActive]}>
                  {m.charAt(0).toUpperCase() + m.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </>
      )}

      <View style={styles.actions}>
        <TouchableOpacity style={styles.cancelBtn} onPress={onClose}>
          <Text style={styles.cancelText}>Cancel</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.saveBtn}
          onPress={() =>
            onSave({
              quantity: Math.max(1, parseInt(quantity, 10) || 1),
              paymentMethod,
            })
          }
        >
          <Text style={styles.saveText}>Save changes</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

export default function EditOrderModal({ visible, order, onClose, onSave }) {
  if (!order) return null;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <EditOrderForm key={order.orderId || order.id} order={order} onClose={onClose} onSave={onSave} />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'center', padding: Spacing.base },
  card: { backgroundColor: Colors.white, borderRadius: BorderRadius.md, padding: Spacing.base, ...Shadows.card },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 17, fontWeight: '700', color: Colors.ink },
  subtitle: { fontSize: 13, color: Colors.muted, marginTop: 4, marginBottom: Spacing.md },
  label: { fontSize: 13, fontWeight: '600', color: Colors.ink, marginTop: Spacing.sm, marginBottom: 6 },
  qtyRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  qtyBtn: { width: 38, height: 38, borderRadius: 10, backgroundColor: Colors.pale, justifyContent: 'center', alignItems: 'center' },
  qtyInput: { width: 56, height: 38, borderWidth: 1, borderColor: Colors.line, borderRadius: 10, textAlign: 'center', fontSize: 16, fontWeight: '600', color: Colors.ink },
  payRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  payPill: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, borderWidth: 1, borderColor: Colors.line, backgroundColor: Colors.white },
  payPillActive: { backgroundColor: Colors.primaryGreen, borderColor: Colors.primaryGreen },
  payText: { fontSize: 13, fontWeight: '600', color: Colors.ink },
  payTextActive: { color: Colors.white },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10, marginTop: Spacing.lg },
  cancelBtn: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 10, backgroundColor: Colors.pale },
  cancelText: { fontSize: 14, fontWeight: '600', color: Colors.ink },
  saveBtn: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 10, backgroundColor: Colors.primaryGreen },
  saveText: { fontSize: 14, fontWeight: '600', color: Colors.white },
});
