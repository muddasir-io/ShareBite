import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { AuthProvider } from '../contexts/AuthContext';
import { LocationProvider } from '../contexts/LocationContext';
import { NotificationProvider } from '../contexts/NotificationContext';
import { Colors } from '../constants/theme';

export default function RootLayout() {
  return (
    <AuthProvider>
      <LocationProvider>
        <NotificationProvider>
          <StatusBar style="dark" />
          <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: Colors.background } }}>
            <Stack.Screen name="(auth)" />
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="product-details" options={{ presentation: 'card' }} />
            <Stack.Screen name="checkout" options={{ presentation: 'card' }} />
            <Stack.Screen name="order-tracking" options={{ presentation: 'card' }} />
            <Stack.Screen name="reservation-success" options={{ presentation: 'card' }} />
            <Stack.Screen name="reservation-failed" options={{ presentation: 'card' }} />
            <Stack.Screen name="location-picker" options={{ presentation: 'fullScreenModal' }} />
            <Stack.Screen name="donate-food" options={{ presentation: 'card' }} />
            <Stack.Screen name="about" options={{ presentation: 'card' }} />
            <Stack.Screen name="report" options={{ presentation: 'card' }} />
            <Stack.Screen name="food-safety" options={{ presentation: 'card' }} />
            <Stack.Screen name="nearby-stores" options={{ presentation: 'card' }} />
            <Stack.Screen name="settings" options={{ presentation: 'card' }} />
            <Stack.Screen name="profile-edit" options={{ presentation: 'card' }} />
            <Stack.Screen name="change-password" options={{ presentation: 'card' }} />
            <Stack.Screen name="notifications" options={{ presentation: 'card' }} />
            <Stack.Screen name="my-donations" options={{ presentation: 'card' }} />
            <Stack.Screen name="saved-stores" options={{ presentation: 'card' }} />
            <Stack.Screen name="seller-dashboard" options={{ presentation: 'card' }} />
            <Stack.Screen name="add-food" options={{ presentation: 'card' }} />
            <Stack.Screen name="logout-modal" options={{ presentation: 'transparentModal', animation: 'fade' }} />
          </Stack>
        </NotificationProvider>
      </LocationProvider>
    </AuthProvider>
  );
}
