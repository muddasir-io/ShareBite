import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Colors, Spacing, BorderRadius, Shadows } from '../constants/theme';
import { useAuth } from '../contexts/AuthContext';
import Button from '../components/Button';

export default function LogoutModal() {
  const router = useRouter();
  const { logout } = useAuth();
  const [loading, setLoading] = useState(false);

  const handleLogout = async () => {
    setLoading(true);
    try {
      await logout();
      router.replace('/(auth)/welcome');
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  return (
    <View style={styles.overlay}>
      <View style={styles.card}>
        <Text style={styles.title}>Confirm logout</Text>
        <Text style={styles.message}>Are you sure you want to logout from ShareBite?</Text>
        <Button title="Logout" variant="danger" onPress={handleLogout} loading={loading} />
        <View style={{ height: 10 }} />
        <Button title="Cancel" variant="outline" onPress={() => router.back()} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center', padding: Spacing.lg },
  card: { backgroundColor: Colors.white, borderRadius: BorderRadius.md, padding: Spacing.lg, width: '100%', maxWidth: 340, ...Shadows.card },
  title: { fontSize: 20, fontWeight: '700', color: Colors.ink, textAlign: 'center' },
  message: { fontSize: 15, color: Colors.muted, textAlign: 'center', marginVertical: Spacing.base, lineHeight: 22 },
});
