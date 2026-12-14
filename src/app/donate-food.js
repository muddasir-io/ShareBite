import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Spacing, BorderRadius, Shadows } from '../constants/theme';
import { useAuth } from '../contexts/AuthContext';
import { useLocation } from '../contexts/LocationContext';
import { createDonation } from '../database/database';
import Button from '../components/Button';
import Input from '../components/Input';
import { Ionicons } from '@expo/vector-icons';
import LiveFoodCamera from '../components/LiveFoodCamera';
import { CalendarPickerModal } from '../components/DateTimePickerModal';
import { uploadFoodImage } from '../database/database';

const CATEGORIES = ['Bakery & Cafe', 'Meals', 'Snacks', 'Drinks', 'Groceries'];

export default function DonateFoodScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { location } = useLocation();
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Bakery & Cafe');
  const [quantity, setQuantity] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [pickupInfo, setPickupInfo] = useState('');
  const [storageInfo, setStorageInfo] = useState('');
  const [loading, setLoading] = useState(false);
  const [photoUri, setPhotoUri] = useState(null);
  const [showCatPicker, setShowCatPicker] = useState(false);
  const [showExpiryPicker, setShowExpiryPicker] = useState(false);

  const handleSubmit = async () => {
    if (!name.trim()) { Alert.alert('Error', 'Please enter food name.'); return; }
    if (!quantity || parseInt(quantity) < 1) { Alert.alert('Error', 'Please enter valid quantity.'); return; }
    if (!expiryDate.trim()) { Alert.alert('Error', 'Please enter expiry date.'); return; }
    if (!photoUri) { Alert.alert('Food photo required', 'Open the camera and take a live photo of the donated food before submitting.'); return; }
    if (!user?.id) { Alert.alert('Sign in required', 'Please sign in with a seller account before publishing.'); return; }
    setLoading(true);
    try {
      const imageUrl = await uploadFoodImage(photoUri, user.id);
      await createDonation({
        sellerId: user.id, name: name.trim(), category, quantity: parseInt(quantity), imageUrl,
        expiryDate: expiryDate.trim(), pickupInfo: pickupInfo.trim(), storageInfo: storageInfo.trim(),
        storeName: user?.fullName || 'ShareBite Seller', description: `Donated ${name.trim()}`,
        latitude: location?.isSet ? location.latitude : null, longitude: location?.isSet ? location.longitude : null,
      });
      Alert.alert('Thank You!', 'Your food donation has been submitted.', [{ text: 'OK', onPress: () => router.back() }]);
    } catch (err) { Alert.alert('Error', err.message); }
    finally { setLoading(false); }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.headerBar}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}><Ionicons name="arrow-back" size={24} color={Colors.ink} /></TouchableOpacity>
        <Text style={styles.headerTitle}>Donate food</Text>
        <View style={{ width: 40 }} />
      </View>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Text style={styles.tagline}>Share food. Share good.</Text>
        <Text style={styles.subtitle}>Give surplus food a place at someone's table.</Text>

        <LiveFoodCamera photoUri={photoUri} onPhotoTaken={setPhotoUri} required />

        <Input label="Food name" placeholder="e.g. Bread pack" value={name} onChangeText={setName} />
        
        <Text style={styles.label}>Food category</Text>
        <TouchableOpacity style={styles.picker} onPress={() => setShowCatPicker(!showCatPicker)}>
          <Text style={styles.pickerText}>{category}</Text>
          <Ionicons name="chevron-down" size={18} color={Colors.muted} />
        </TouchableOpacity>
        {showCatPicker && (
          <View style={styles.pickerDropdown}>
            {CATEGORIES.map((c) => (
              <TouchableOpacity key={c} style={styles.pickerOption} onPress={() => { setCategory(c); setShowCatPicker(false); }}>
                <Text style={[styles.pickerOptionText, category === c && { color: Colors.primaryGreen, fontWeight: '600' }]}>{c}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        <Input label="Quantity available" placeholder="e.g. 10 packs" value={quantity} onChangeText={setQuantity} keyboardType="numeric" />
        <Text style={styles.label}>Expiry date</Text>
        <TouchableOpacity style={styles.picker} onPress={() => setShowExpiryPicker(true)}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Ionicons name="calendar-outline" size={18} color={Colors.primaryGreen} />
            <Text style={[styles.pickerText, !expiryDate && { color: Colors.muted }]}>
              {expiryDate || 'Select expiry date'}
            </Text>
          </View>
          <Ionicons name="chevron-down" size={18} color={Colors.muted} />
        </TouchableOpacity>
        <Input label="Pickup information" placeholder="e.g. Pickup today 5-7 PM" value={pickupInfo} onChangeText={setPickupInfo} />
        <Input label="Storage information" placeholder="e.g. Keep refrigerated" value={storageInfo} onChangeText={setStorageInfo} />

        <Button title="Submit donation" onPress={handleSubmit} loading={loading} />
        <View style={{ height: 24 }} />
      </ScrollView>
      <CalendarPickerModal
        visible={showExpiryPicker}
        value={expiryDate}
        title="Select Expiry Date"
        onSelect={setExpiryDate}
        onClose={() => setShowExpiryPicker(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  headerBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.base, paddingVertical: Spacing.sm },
  backBtn: { width: 40, height: 40, justifyContent: 'center' },
  headerTitle: { flex: 1, textAlign: 'center', fontSize: 17, fontWeight: '600', color: Colors.ink },
  scroll: { padding: Spacing.base, paddingBottom: 32 },
  tagline: { fontSize: 20, fontWeight: '700', color: Colors.ink },
  subtitle: { fontSize: 14, color: Colors.muted, marginTop: 4, marginBottom: Spacing.lg },
  label: { fontSize: 14, fontWeight: '500', color: Colors.ink, marginBottom: 8 },
  picker: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: Colors.white, borderRadius: BorderRadius.sm, borderWidth: 1.5, borderColor: Colors.line, paddingHorizontal: Spacing.base, paddingVertical: 14, marginBottom: Spacing.base },
  pickerText: { fontSize: 16, color: Colors.ink },
  pickerDropdown: { backgroundColor: Colors.white, borderRadius: BorderRadius.sm, borderWidth: 1, borderColor: Colors.line, marginTop: -12, marginBottom: Spacing.base, ...Shadows.card },
  pickerOption: { paddingHorizontal: Spacing.base, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: Colors.line },
  pickerOptionText: { fontSize: 15, color: Colors.ink },
});
