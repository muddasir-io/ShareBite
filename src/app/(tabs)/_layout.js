import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '../../constants/theme';
import { useAuth } from '../../contexts/AuthContext';
import ShareBiteTabBar from '../../components/ShareBiteTabBar';

export default function TabLayout() {
  const { user } = useAuth();
  const insets = useSafeAreaInsets();
  const isSeller = user?.role === 'seller' || user?.role === 'both';
  const bottomInset = Math.max(insets.bottom, 8);

  return (
    <Tabs
      tabBar={(props) => <ShareBiteTabBar {...props} />}
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: Colors.primaryGreen,
        tabBarInactiveTintColor: Colors.muted,
        tabBarStyle: {
          backgroundColor: Colors.white,
          borderTopColor: Colors.line,
          height: 58 + bottomInset,
          paddingBottom: bottomInset + 4,
          paddingTop: 6,
        },
        tabBarLabelStyle: { fontSize: 12, fontWeight: '500' },
      }}
    >
      <Tabs.Screen name="home" options={{
        title: 'Home',
        tabBarIcon: ({ color, size }) => <Ionicons name="home-outline" size={size} color={color} />,
      }} />
      <Tabs.Screen name="explore" options={{
        title: 'Explore',
        tabBarIcon: ({ color, size }) => <Ionicons name="compass-outline" size={size} color={color} />,
      }} />
      {/* Buyers order food; sellers manage listings from the Add/Sell Food tab. */}
      <Tabs.Screen name="orders" options={{
        title: 'My Orders',
        href: isSeller ? null : undefined,
        tabBarIcon: ({ color, size }) => <Ionicons name="receipt-outline" size={size} color={color} />,
      }} />
      <Tabs.Screen name="sell" options={{
        title: 'Add/Sell Food',
        href: isSeller ? undefined : null,
        tabBarIcon: ({ color, size }) => <Ionicons name="add-circle-outline" size={size} color={color} />,
      }} />
      <Tabs.Screen name="profile" options={{
        title: 'Profile',
        tabBarIcon: ({ color, size }) => <Ionicons name="person-outline" size={size} color={color} />,
      }} />
    </Tabs>
  );
}
