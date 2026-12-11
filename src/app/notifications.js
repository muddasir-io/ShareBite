import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Spacing, BorderRadius, Shadows } from '../constants/theme';
import { useAuth } from '../contexts/AuthContext';
import { getUserNotifications, markNotificationRead } from '../database/database';
import { Ionicons } from '@expo/vector-icons';

export default function NotificationsScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [notifs, setNotifs] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => { try { if (user) setNotifs(await getUserNotifications(user.id)); } catch(e){} finally { setLoading(false); } };
  useEffect(() => { load(); }, [user]);

  const handlePress = async (item) => {
    if (!item.isRead) { await markNotificationRead(item.id); load(); }
  };

  const getIcon = (type) => {
    if (type?.includes('confirmed') || type?.includes('claimed')) return 'checkmark-circle-outline';
    if (type?.includes('ready')) return 'bag-check-outline';
    if (type?.includes('cancelled')) return 'close-circle-outline';
    return 'notifications-outline';
  };

  const timeAgo = (d) => {
    const diff = Date.now() - new Date(d).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.headerBar}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}><Ionicons name="arrow-back" size={24} color={Colors.ink} /></TouchableOpacity>
        <Text style={styles.headerTitle}>Notifications</Text>
        <View style={{ width: 40 }} />
      </View>
      {loading ? <ActivityIndicator size="large" color={Colors.primaryGreen} style={{ marginTop: 32 }} /> :
        notifs.length === 0 ? (
          <View style={styles.empty}><Ionicons name="notifications-off-outline" size={48} color={Colors.muted} /><Text style={styles.emptyText}>No notifications yet</Text></View>
        ) : (
          <FlatList data={notifs} keyExtractor={(i) => String(i.id)} contentContainerStyle={{ paddingBottom: 20 }}
            renderItem={({ item }) => (
              <TouchableOpacity style={[styles.notifItem, !item.isRead && styles.unread]} onPress={() => handlePress(item)}>
                <View style={styles.notifIcon}><Ionicons name={getIcon(item.type)} size={22} color={Colors.primaryGreen} /></View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.notifTitle}>{item.title}</Text>
                  <Text style={styles.notifMsg} numberOfLines={2}>{item.message}</Text>
                  <Text style={styles.notifTime}>{timeAgo(item.createdAt)}</Text>
                </View>
                {!item.isRead && <View style={styles.dot} />}
              </TouchableOpacity>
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
  notifItem: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.white, marginHorizontal: Spacing.base, marginTop: Spacing.sm, padding: Spacing.md, borderRadius: BorderRadius.sm, ...Shadows.card },
  unread: { backgroundColor: Colors.pale },
  notifIcon: { width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.greenOverlay, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  notifTitle: { fontSize: 14, fontWeight: '600', color: Colors.ink },
  notifMsg: { fontSize: 13, color: Colors.muted, marginTop: 2, lineHeight: 18 },
  notifTime: { fontSize: 11, color: Colors.muted, marginTop: 4 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.primaryGreen },
});
