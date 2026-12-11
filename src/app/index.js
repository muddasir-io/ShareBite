import { useEffect } from 'react';
import { useRouter } from 'expo-router';
import { View, ActivityIndicator } from 'react-native';
import { useAuth } from '../contexts/AuthContext';
import { Colors } from '../constants/theme';

export default function Index() {
  const router = useRouter();
  const { isAuthenticated, isGuest, isLoading } = useAuth();

  useEffect(() => {
    if (isLoading) return;
    if (isAuthenticated || isGuest) {
      router.replace('/(tabs)/home');
    } else {
      router.replace('/(auth)/welcome');
    }
  }, [isLoading, isAuthenticated, isGuest]);

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.background }}>
      <ActivityIndicator size="large" color={Colors.primaryGreen} />
    </View>
  );
}
