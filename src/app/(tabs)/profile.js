import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Spacing, BorderRadius, Shadows } from '../../constants/theme';
import { useAuth } from '../../contexts/AuthContext';
import { Ionicons } from '@expo/vector-icons';
import Button from '../../components/Button';

const MENU_ITEMS = [
  { icon: 'receipt-outline', label: 'My reservations', route: '/(tabs)/orders', buyerOnly: true },
  { icon: 'heart-outline', label: 'My donations', route: '/my-donations' },
  { icon: 'time-outline', label: 'Order history', route: '/(tabs)/orders', buyerOnly: true },
  { icon: 'bookmark-outline', label: 'Saved stores', route: '/saved-stores' },
  { icon: 'help-circle-outline', label: 'Help & support', route: '/about' },
  { icon: 'settings-outline', label: 'Settings', route: '/settings' },
];

export default function ProfileScreen() {
  const router = useRouter();
  const { user, isGuest, isAuthenticated } = useAuth();
  const isSeller = user?.role === 'seller' || user?.role === 'both';
  const menuItems = MENU_ITEMS.filter((item) => !(isSeller && item.buyerOnly));

  if (!isAuthenticated || isGuest) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.header}>Profile</Text>
        <View style={styles.guestView}>
          <Ionicons name="person-circle-outline" size={64} color={Colors.muted} />
          <Text style={styles.guestTitle}>Welcome to ShareBite</Text>
          <Text style={styles.guestSub}>Log in to manage your reservations, donations, and more.</Text>
          <Button title="Login" onPress={() => router.push('/(auth)/login')} style={{ width: 200, marginTop: 16 }} />
          <Button title="Create account" variant="outline" onPress={() => router.push('/(auth)/signup')} style={{ width: 200, marginTop: 8 }} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView>
        <Text style={styles.header}>Profile</Text>
        {/* User Info */}
        <View style={styles.userCard}>
          <View style={styles.avatar}><Text style={styles.avatarText}>{user.fullName?.charAt(0)?.toUpperCase() || 'U'}</Text></View>
          <View>
            <Text style={styles.userName}>{user.fullName}</Text>
            <Text style={styles.userPhone}>{user.phone}</Text>
          </View>
        </View>

        {/* Seller Dashboard Link */}
        {isSeller && (
          <TouchableOpacity style={styles.sellerBanner} onPress={() => router.push('/seller-dashboard')}>
            <Ionicons name="storefront-outline" size={24} color={Colors.white} />
            <Text style={styles.sellerBannerText}>Seller Dashboard</Text>
            <Ionicons name="chevron-forward" size={18} color={Colors.white} />
          </TouchableOpacity>
        )}

        {/* Donate food */}
        <TouchableOpacity style={styles.donateBanner} onPress={() => router.push('/donate-food')}>
          <Ionicons name="gift-outline" size={24} color={Colors.primaryGreen} />
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={styles.donateTitle}>Donate Food</Text>
            <Text style={styles.donateSub}>Share surplus food with your community</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={Colors.primaryGreen} />
        </TouchableOpacity>

        {/* Menu Items */}
        <View style={styles.menuCard}>
          {menuItems.map((item, i) => (
            <TouchableOpacity key={i} style={[styles.menuItem, i < menuItems.length - 1 && styles.menuBorder]}
              onPress={() => router.push(item.route)}>
              <Ionicons name={item.icon} size={22} color={Colors.primaryGreen} />
              <Text style={styles.menuLabel}>{item.label}</Text>
              <Ionicons name="chevron-forward" size={16} color={Colors.muted} />
            </TouchableOpacity>
          ))}
        </View>

        {/* Logout */}
        <TouchableOpacity style={styles.logoutItem} onPress={() => router.push('/logout-modal')}>
          <Ionicons name="log-out-outline" size={22} color={Colors.error} />
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>

        <View style={{ height: 32 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { fontSize: 24, fontWeight: '700', color: Colors.ink, paddingHorizontal: Spacing.base, paddingTop: Spacing.sm },
  guestView: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32 },
  guestTitle: { fontSize: 18, fontWeight: '600', color: Colors.ink, marginTop: 12 },
  guestSub: { fontSize: 14, color: Colors.muted, textAlign: 'center', marginTop: 4 },
  userCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.white, marginHorizontal: Spacing.base, marginTop: Spacing.base, padding: Spacing.base, borderRadius: BorderRadius.sm, ...Shadows.card },
  avatar: { width: 56, height: 56, borderRadius: 28, backgroundColor: Colors.primaryGreen, justifyContent: 'center', alignItems: 'center', marginRight: Spacing.md },
  avatarText: { color: Colors.white, fontSize: 24, fontWeight: '700' },
  userName: { fontSize: 18, fontWeight: '700', color: Colors.ink },
  userPhone: { fontSize: 14, color: Colors.muted, marginTop: 2 },
  sellerBanner: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.primaryGreen, marginHorizontal: Spacing.base, marginTop: Spacing.sm, padding: Spacing.base, borderRadius: BorderRadius.sm },
  sellerBannerText: { flex: 1, color: Colors.white, fontSize: 16, fontWeight: '600', marginLeft: 12 },
  donateBanner: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.pale, marginHorizontal: Spacing.base, marginTop: Spacing.sm, padding: Spacing.base, borderRadius: BorderRadius.sm },
  donateTitle: { fontSize: 15, fontWeight: '600', color: Colors.ink },
  donateSub: { fontSize: 12, color: Colors.muted },
  menuCard: { backgroundColor: Colors.white, marginHorizontal: Spacing.base, marginTop: Spacing.base, borderRadius: BorderRadius.sm, ...Shadows.card },
  menuItem: { flexDirection: 'row', alignItems: 'center', padding: Spacing.base },
  menuBorder: { borderBottomWidth: 1, borderBottomColor: Colors.line },
  menuLabel: { flex: 1, marginLeft: 12, fontSize: 15, fontWeight: '500', color: Colors.ink },
  logoutItem: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.white, marginHorizontal: Spacing.base, marginTop: Spacing.sm, padding: Spacing.base, borderRadius: BorderRadius.sm, ...Shadows.card },
  logoutText: { marginLeft: 12, fontSize: 15, fontWeight: '500', color: Colors.error },
});
