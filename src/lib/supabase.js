
import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.EXPO_PUBLIC_SUPABASE_KEY;

// Keep the app shell from crashing at startup if a local .env was not copied into
// the project. Network/auth requests will still require the real Supabase settings.
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseKey);
if (!isSupabaseConfigured && __DEV__) {
    console.warn('ShareBite Supabase configuration is missing. Copy your private .env file from your previous project version.');
}

export const supabase = createClient(
    supabaseUrl || 'https://sharebite-missing-config.supabase.co',
    supabaseKey || 'missing-config-publishable-key',
    {
    auth: {
        storage: AsyncStorage,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
    },
});
