import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Switch, ActivityIndicator } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Spacing, BorderRadius, Shadows } from '../constants/theme';
import { useAuth } from '../contexts/AuthContext';
import { useLocation } from '../contexts/LocationContext';
import { createFoodListing, getFoodListingById, updateListing, uploadFoodImage } from '../database/database';
import Button from '../components/Button';
import Input from '../components/Input';
import { Ionicons } from '@expo/vector-icons';
import LiveFoodCamera from '../components/LiveFoodCamera';
import { CalendarPickerModal, TimePickerModal } from '../components/DateTimePickerModal';

const CATEGORIES = ['Bakery & Cafe', 'Meals', 'Snacks', 'Drinks', 'Groceries'];

function formatTimeLabel(t) {
  if (!t || !/^\d{1,2}:\d{2}$/.test(t)) return t || 'Select time';
  const [h, m] = t.split(':').map(Number);
  const period = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${period}`;
}

export default function AddFoodScreen({ isTabScreen = false }) {
  const router = useRouter();
  const params = useLocalSearchParams();
  const editId = params?.id ? String(params.id) : null;
  const isEditMode = Boolean(editId) && !isTabScreen;

  const { user } = useAuth();
  const { location } = useLocation();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Meals');
  const [originalPrice, setOriginalPrice] = useState('');
  const [discountedPrice, setDiscountedPrice] = useState('');
  const [quantity, setQuantity] = useState('');
  const [pickupStart, setPickupStart] = useState('17:00');
  const [pickupEnd, setPickupEnd] = useState('19:00');
  const [expiryDate, setExpiryDate] = useState('');
  const [storageInfo, setStorageInfo] = useState('');
  const [isDonation, setIsDonation] = useState(false);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(isEditMode);
  const [photoUri, setPhotoUri] = useState(null);
  const [showCat, setShowCat] = useState(false);
  const [showExpiryPicker, setShowExpiryPicker] = useState(false);
  const [showStartTimePicker, setShowStartTimePicker] = useState(false);
  const [showEndTimePicker, setShowEndTimePicker] = useState(false);

  useEffect(() => {
    if (!isEditMode) return;
    let active = true;
    const loadListing = async () => {
      try {
        const item = await getFoodListingById(editId);
        if (!active || !item) return;
        setName(item.name || '');
        setDescription(item.description || '');
        setCategory(item.category || 'Meals');
        setOriginalPrice(item.originalPrice ? String(item.originalPrice) : '');
        setDiscountedPrice(item.discountedPrice ? String(item.discountedPrice) : '');
        setQuantity(item.quantityAvailable != null ? String(item.quantityAvailable) : '');
        setPickupStart(item.pickupTimeStart || '17:00');
        setPickupEnd(item.pickupTimeEnd || '19:00');
        setExpiryDate(item.expiryDate || '');
        setStorageInfo(item.storageInfo || '');
        setIsDonation(Boolean(item.isDonation || item.isFreedonation));
        setPhotoUri(item.imageUrl || null);
      } catch (err) {
        Alert.alert('Error', err.message || 'Could not load listing.');
      } finally {
        if (active) setInitialLoading(false);
      }
    };
    loadListing();
    return () => { active = false; };
  }, [editId, isEditMode]);

  const discount = originalPrice && discountedPrice ? Math.round((1 - parseFloat(discountedPrice) / parseFloat(originalPrice)) * 100) : 0;

  const handlePublish = async () => {
    if (!name.trim()) { Alert.alert('Error', 'Enter food name'); return; }
    if (!isDonation && (!originalPrice || !discountedPrice)) { Alert.alert('Error', 'Enter price'); return; }
    if (!quantity || parseInt(quantity) < 1) { Alert.alert('Error', 'Enter valid quantity'); return; }
    if (!expiryDate.trim()) { Alert.alert('Error', 'Enter expiry date'); return; }
    if (!photoUri) { Alert.alert('Food photo required', 'Open the camera and take a live photo of the food before publishing.'); return; }
    if (!user?.id) { Alert.alert('Sign in required', 'Please sign in with a seller account before publishing.'); return; }
    setLoading(true);
    try {
      const imageUrl = /^https?:\/\//i.test(photoUri)
        ? photoUri
        : await uploadFoodImage(photoUri, user.id);

      const qty = parseInt(quantity);
      const listingData = {
        name: name.trim(),
        description: description.trim(),
        category,
        imageUrl,
        originalPrice: isDonation ? 0 : parseFloat(originalPrice),
        discountedPrice: isDonation ? 0 : parseFloat(discountedPrice),
        quantityTotal: qty,
        quantityAvailable: qty,
        discount: isDonation ? 100 : discount,
        pickupTimeStart: pickupStart,
        pickupTimeEnd: pickupEnd,
        expiryDate: expiryDate.trim(),
        storageInfo: storageInfo.trim(),
        isDonation,
      };

      if (isEditMode) {
        await updateListing(editId, listingData);
        Alert.alert('Updated!', 'Your food listing has been updated.', [{
          text: 'OK',
          onPress: () => router.back(),
        }]);
      } else {
        await createFoodListing({
          ...listingData,
          sellerId: user.id,
          storeName: user?.fullName || 'My Store',
          storeDistance: null,
          storeRating: null,
          latitude: location?.isSet ? location.latitude : null,
          longitude: location?.isSet ? location.longitude : null,
        });
        Alert.alert('Published!', 'Your food listing is now live.', [{
          text: 'OK',
          onPress: () => (isTabScreen ? router.replace('/(tabs)/home') : router.back()),
        }]);
      }
    } catch (err) { Alert.alert('Error', err.message); }
    finally { setLoading(false); }
  };

  if (initialLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color={Colors.primaryGreen} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={isTabScreen ? ['top', 'left', 'right'] : undefined}>
      <View style={styles.headerBar}>
        {isTabScreen ? (
          <View style={styles.backBtn} />
        ) : (
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}><Ionicons name="arrow-back" size={24} color={Colors.ink} /></TouchableOpacity>
        )}
        <Text style={styles.headerTitle}>
          {isEditMode ? 'Edit food listing' : (isTabScreen ? 'Add/Sell Food' : 'Add food listing')}
        </Text>
        <View style={{ width: 40 }} />
      </View>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <LiveFoodCamera photoUri={photoUri} onPhotoTaken={setPhotoUri} required />

        <Input label="Food name" placeholder="e.g. Biryani pack" value={name} onChangeText={setName} />
        <Input label="Description" placeholder="Describe your food..." value={description} onChangeText={setDescription} multiline numberOfLines={3} />

        <Text style={styles.label}>Category</Text>
        <TouchableOpacity style={styles.picker} onPress={() => setShowCat(!showCat)}>
          <Text style={styles.pickerText}>{category}</Text>
          <Ionicons name="chevron-down" size={18} color={Colors.muted} />
        </TouchableOpacity>
        {showCat && <View style={styles.dropdown}>
          {CATEGORIES.map(c => <TouchableOpacity key={c} style={styles.dropItem} onPress={() => { setCategory(c); setShowCat(false); }}>
            <Text style={[styles.dropText, category === c && { color: Colors.primaryGreen, fontWeight: '600' }]}>{c}</Text>
          </TouchableOpacity>)}
        </View>}

        <View style={styles.toggleRow}>
          <View style={{ flex: 1 }}><Text style={styles.toggleTitle}>Free donation</Text><Text style={styles.toggleSub}>List as free food</Text></View>
          <Switch value={isDonation} onValueChange={setIsDonation} trackColor={{ true: Colors.primaryGreen }} thumbColor={Colors.white} />
        </View>

        {!isDonation && <>
          <Input label="Original price (Rs.)" placeholder="e.g. 300" value={originalPrice} onChangeText={setOriginalPrice} keyboardType="numeric" />
          <Input label="Discounted price (Rs.)" placeholder="e.g. 180" value={discountedPrice} onChangeText={setDiscountedPrice} keyboardType="numeric" />
          {discount > 0 && <Text style={styles.discountInfo}>Discount: {discount}%</Text>}
        </>}

        <Input label="Quantity" placeholder="e.g. 10" value={quantity} onChangeText={setQuantity} keyboardType="numeric" />

        <Text style={styles.label}>Pickup time window</Text>
        <View style={styles.timeRow}>
          <TouchableOpacity style={[styles.picker, styles.timePickerBtn]} onPress={() => setShowStartTimePicker(true)}>
            <View style={styles.pickerLeft}>
              <Ionicons name="time-outline" size={18} color={Colors.primaryGreen} />
              <Text style={styles.pickerText}>{formatTimeLabel(pickupStart)}</Text>
            </View>
            <Text style={styles.pickerSubTag}>Start</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.picker, styles.timePickerBtn]} onPress={() => setShowEndTimePicker(true)}>
            <View style={styles.pickerLeft}>
              <Ionicons name="time-outline" size={18} color={Colors.orange} />
              <Text style={styles.pickerText}>{formatTimeLabel(pickupEnd)}</Text>
            </View>
            <Text style={styles.pickerSubTag}>End</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.label}>Expiry date</Text>
        <TouchableOpacity style={styles.picker} onPress={() => setShowExpiryPicker(true)}>
          <View style={styles.pickerLeft}>
            <Ionicons name="calendar-outline" size={18} color={Colors.primaryGreen} />
            <Text style={[styles.pickerText, !expiryDate && { color: Colors.muted }]}>
              {expiryDate || 'Select expiry date'}
            </Text>
          </View>
          <Ionicons name="chevron-down" size={18} color={Colors.muted} />
        </TouchableOpacity>

        <Input label="Storage info" placeholder="e.g. Keep refrigerated" value={storageInfo} onChangeText={setStorageInfo} />

        <Button title={isEditMode ? 'Save Changes' : 'Publish Listing'} onPress={handlePublish} loading={loading} />
        <View style={{ height: 24 }} />
      </ScrollView>

      <CalendarPickerModal
        visible={showExpiryPicker}
        value={expiryDate}
        title="Select Expiry Date"
        onSelect={setExpiryDate}
        onClose={() => setShowExpiryPicker(false)}
      />
      <TimePickerModal
        visible={showStartTimePicker}
        value={pickupStart}
        title="Pickup Start Time"
        onSelect={setPickupStart}
        onClose={() => setShowStartTimePicker(false)}
      />
      <TimePickerModal
        visible={showEndTimePicker}
        value={pickupEnd}
        title="Pickup End Time"
        onSelect={setPickupEnd}
        onClose={() => setShowEndTimePicker(false)}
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
  imagePlaceholder: { height: 120, backgroundColor: Colors.pale, borderRadius: BorderRadius.sm, justifyContent: 'center', alignItems: 'center', marginBottom: Spacing.base, borderWidth: 2, borderColor: Colors.line, borderStyle: 'dashed' },
  imgText: { fontSize: 13, color: Colors.muted, marginTop: 4 },
  label: { fontSize: 14, fontWeight: '500', color: Colors.ink, marginBottom: 8 },
  picker: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: Colors.white, borderRadius: BorderRadius.sm, borderWidth: 1.5, borderColor: Colors.line, paddingHorizontal: Spacing.base, paddingVertical: 14, marginBottom: Spacing.base },
  pickerLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  pickerText: { fontSize: 16, color: Colors.ink },
  pickerSubTag: { fontSize: 12, fontWeight: '600', color: Colors.muted },
  timeRow: { flexDirection: 'row', gap: 10 },
  timePickerBtn: { flex: 1 },
  dropdown: { backgroundColor: Colors.white, borderRadius: BorderRadius.sm, borderWidth: 1, borderColor: Colors.line, marginTop: -12, marginBottom: Spacing.base, ...Shadows.card },
  dropItem: { padding: 12, borderBottomWidth: 1, borderBottomColor: Colors.line },
  dropText: { fontSize: 15, color: Colors.ink },
  toggleRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.pale, padding: Spacing.base, borderRadius: BorderRadius.sm, marginBottom: Spacing.base },
  toggleTitle: { fontSize: 15, fontWeight: '600', color: Colors.ink },
  toggleSub: { fontSize: 12, color: Colors.muted },
  discountInfo: { fontSize: 14, fontWeight: '600', color: Colors.orange, marginTop: -8, marginBottom: Spacing.base },
});
