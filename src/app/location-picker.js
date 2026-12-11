import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, Alert, FlatList, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, Spacing, BorderRadius, Shadows } from '../constants/theme';
import { useLocation } from '../contexts/LocationContext';
import Button from '../components/Button';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';

const PRESET_LOCATIONS = [
  { address: 'LUMS, DHA, Lahore', latitude: 31.4126, longitude: 74.2096 },
  { address: 'FAST-NUCES, Faisal Town, Lahore', latitude: 31.4812, longitude: 74.3031 },
  { address: 'NUST, H-12, Islamabad', latitude: 33.6422, longitude: 72.9907 },
  { address: 'UET, GT Road, Lahore', latitude: 31.5753, longitude: 74.3561 },
  { address: 'GCU, Katchery Road, Lahore', latitude: 31.5699, longitude: 74.3098 },
  { address: 'Punjab University, New Campus, Lahore', latitude: 31.4898, longitude: 74.3818 },
  { address: 'COMSATS, Defence Road, Lahore', latitude: 31.4044, longitude: 74.2082 },
  { address: 'IBA, University Road, Karachi', latitude: 24.9381, longitude: 67.0745 },
];

export default function LocationPickerScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { setLocation } = useLocation();
  const [search, setSearch] = useState('');
  const [selectedAddress, setSelectedAddress] = useState('');
  const [selectedCoords, setSelectedCoords] = useState(null);
  const [loading, setLoading] = useState(false);
  const [filtered, setFiltered] = useState(PRESET_LOCATIONS);

  useEffect(() => {
    if (search.trim()) {
      setFiltered(PRESET_LOCATIONS.filter(l => l.address.toLowerCase().includes(search.toLowerCase())));
    } else {
      setFiltered(PRESET_LOCATIONS);
    }
  }, [search]);

  const handleCurrentLocation = async () => {
    setLoading(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Location permission is required to detect your current location.');
        setLoading(false);
        return;
      }
      const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const [geocode] = await Location.reverseGeocodeAsync({ latitude: loc.coords.latitude, longitude: loc.coords.longitude });
      const address = geocode ? `${geocode.street || ''} ${geocode.city || ''} ${geocode.region || ''}`.trim() : `${loc.coords.latitude.toFixed(4)}, ${loc.coords.longitude.toFixed(4)}`;
      setSelectedAddress(address || 'Current Location');
      setSelectedCoords({ latitude: loc.coords.latitude, longitude: loc.coords.longitude });
    } catch (err) {
      Alert.alert('Error', 'Could not get your location. Please select manually.');
    } finally { setLoading(false); }
  };

  const selectPreset = (preset) => {
    setSelectedAddress(preset.address);
    setSelectedCoords({ latitude: preset.latitude, longitude: preset.longitude });
  };

  const handleConfirm = async () => {
    if (!selectedAddress) { Alert.alert('Select Location', 'Please select or search for a location first.'); return; }
    await setLocation({
      address: selectedAddress,
      latitude: selectedCoords?.latitude || 31.5204,
      longitude: selectedCoords?.longitude || 74.3587,
    });
    router.back();
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.headerBar}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}><Ionicons name="close" size={24} color={Colors.ink} /></TouchableOpacity>
        <Text style={styles.headerTitle}>Select Location</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Search */}
      <View style={styles.searchBar}>
        <Ionicons name="search-outline" size={20} color={Colors.muted} />
        <TextInput style={styles.searchInput} placeholder="Search for an address..." placeholderTextColor={Colors.muted}
          value={search} onChangeText={setSearch} />
      </View>

      {/* Use Current Location */}
      <TouchableOpacity style={styles.currentBtn} onPress={handleCurrentLocation} disabled={loading}>
        {loading ? <ActivityIndicator size="small" color={Colors.primaryGreen} /> : <Ionicons name="navigate-outline" size={20} color={Colors.primaryGreen} />}
        <Text style={styles.currentBtnText}>Use current location</Text>
      </TouchableOpacity>

      {/* Current-location status only. Map display removed; GPS location remains available. */}
      <View style={styles.locationInfo}>
        <Ionicons name="location-outline" size={24} color={Colors.primaryGreen} />
        <Text style={styles.locationInfoTitle}>Location without map</Text>
        <Text style={styles.locationInfoText}>
          Use current location to detect your GPS position, or choose a saved campus below.
        </Text>
        {selectedCoords ? (
          <Text style={styles.coordsText}>
            {selectedCoords.latitude.toFixed(5)}, {selectedCoords.longitude.toFixed(5)}
          </Text>
        ) : null}
      </View>

      {/* Preset Locations */}
      <Text style={styles.sectionTitle}>Popular campuses</Text>
      <FlatList data={filtered} keyExtractor={(_, i) => String(i)}
        contentContainerStyle={{ paddingBottom: 120 + insets.bottom }}
        renderItem={({ item }) => (
          <TouchableOpacity style={[styles.presetItem, selectedAddress === item.address && styles.presetActive]}
            onPress={() => selectPreset(item)}>
            <Ionicons name="location-outline" size={20} color={selectedAddress === item.address ? Colors.primaryGreen : Colors.muted} />
            <Text style={[styles.presetText, selectedAddress === item.address && { color: Colors.primaryGreen, fontWeight: '600' }]}>{item.address}</Text>
            {selectedAddress === item.address && <Ionicons name="checkmark-circle" size={20} color={Colors.primaryGreen} />}
          </TouchableOpacity>
        )} />

      {/* Bottom: Selected + Confirm */}
      <View style={[styles.bottomBar, { paddingBottom: Math.max(insets.bottom, Spacing.base) }]}>
        {selectedAddress ? (
          <View style={styles.selectedRow}>
            <Ionicons name="location" size={18} color={Colors.primaryGreen} />
            <Text style={styles.selectedText} numberOfLines={1}>{selectedAddress}</Text>
          </View>
        ) : (
          <Text style={styles.selectPrompt}>Select a location above</Text>
        )}
        <Button title="Confirm Location" onPress={handleConfirm} disabled={!selectedAddress} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  headerBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.base, paddingVertical: Spacing.sm },
  backBtn: { width: 40, height: 40, justifyContent: 'center' },
  headerTitle: { flex: 1, textAlign: 'center', fontSize: 17, fontWeight: '600', color: Colors.ink },
  searchBar: { flexDirection: 'row', alignItems: 'center', marginHorizontal: Spacing.base, backgroundColor: Colors.white, borderRadius: BorderRadius.sm, borderWidth: 1, borderColor: Colors.line, paddingHorizontal: Spacing.md },
  searchInput: { flex: 1, paddingVertical: 10, fontSize: 15, color: Colors.ink, marginLeft: 8 },
  currentBtn: { flexDirection: 'row', alignItems: 'center', marginHorizontal: Spacing.base, marginTop: Spacing.sm, padding: Spacing.md, backgroundColor: Colors.pale, borderRadius: BorderRadius.sm },
  currentBtnText: { marginLeft: 8, fontSize: 15, fontWeight: '600', color: Colors.primaryGreen },
  locationInfo: { marginHorizontal: Spacing.base, marginVertical: Spacing.md, padding: Spacing.base, backgroundColor: Colors.pale, borderRadius: BorderRadius.sm, alignItems: 'center' },
  locationInfoTitle: { fontSize: 15, fontWeight: '600', color: Colors.ink, marginTop: 6 },
  locationInfoText: { fontSize: 12, color: Colors.muted, textAlign: 'center', marginTop: 5 },
  coordsText: { fontSize: 12, color: Colors.primaryGreen, marginTop: 8 },
  sectionTitle: { fontSize: 15, fontWeight: '600', color: Colors.ink, paddingHorizontal: Spacing.base, marginTop: Spacing.base, marginBottom: 4 },
  presetItem: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.base, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: Colors.line },
  presetActive: { backgroundColor: Colors.greenOverlay },
  presetText: { flex: 1, marginLeft: 10, fontSize: 14, color: Colors.ink },
  bottomBar: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: Colors.white, padding: Spacing.base, borderTopWidth: 1, borderTopColor: Colors.line, ...Shadows.bottomTab },
  selectedRow: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.sm },
  selectedText: { flex: 1, marginLeft: 6, fontSize: 14, fontWeight: '600', color: Colors.ink },
  selectPrompt: { textAlign: 'center', color: Colors.muted, fontSize: 14, marginBottom: Spacing.sm },
});
