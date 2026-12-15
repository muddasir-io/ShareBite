import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Alert, TouchableOpacity, Image, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { Colors, Spacing, BorderRadius, Shadows } from '../constants/theme';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { uploadAvatarImage, invalidateProfileCache } from '../database/database';
import Input from '../components/Input';
import Button from '../components/Button';
import { Ionicons } from '@expo/vector-icons';

export default function ProfileEditScreen() {
  const router = useRouter();
  const { user, refreshUser, setOptimisticUser } = useAuth();
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [avatarUri, setAvatarUri] = useState(user?.avatarUrl || null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setFullName(user?.fullName || '');
    setAvatarUri(user?.avatarUrl || null);
  }, [user]);

  const takeLivePhoto = async () => {
    try {
      const perm = await ImagePicker.requestCameraPermissionsAsync();
      if (!perm.granted) {
        Alert.alert('Camera permission needed', 'Allow camera access in settings to take a profile photo.');
        return;
      }
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });
      if (!result.canceled && result.assets?.[0]?.uri) {
        setAvatarUri(result.assets[0].uri);
      }
    } catch (err) {
      Alert.alert('Camera error', err?.message || 'Could not open camera.');
    }
  };

  const pickFromGallery = async () => {
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        Alert.alert('Gallery permission needed', 'Allow photo library access in settings to choose a profile photo.');
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });
      if (!result.canceled && result.assets?.[0]?.uri) {
        setAvatarUri(result.assets[0].uri);
      }
    } catch (err) {
      Alert.alert('Gallery error', err?.message || 'Could not open gallery.');
    }
  };

  const save = async () => {
    const trimmedName = fullName.trim();
    if (!trimmedName) {
      Alert.alert('Name required', 'Enter your name.');
      return;
    }
    const prevUser = user;
    setLoading(true);
    // Optimistically update the user profile immediately
    setOptimisticUser((curr) => (curr ? { ...curr, fullName: trimmedName, avatarUrl: avatarUri || curr.avatarUrl } : curr));
    router.back();

    try {
      let nextAvatarUrl = prevUser?.avatarUrl || null;
      if (avatarUri && !/^https?:\/\//i.test(avatarUri)) {
        nextAvatarUrl = await uploadAvatarImage(avatarUri, prevUser.id);
      }
      const { error } = await supabase
        .from('profiles')
        .update({
          full_name: trimmedName,
          avatar_url: nextAvatarUrl,
          updated_at: new Date().toISOString(),
        })
        .eq('id', prevUser.id);
      if (error) throw error;
      invalidateProfileCache(prevUser.id);
      await refreshUser();
    } catch (error) {
      // Roll back optimistic state on failure
      setOptimisticUser(prevUser);
      Alert.alert('Update failed', error.message || 'Could not save profile changes.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={Colors.ink} />
        </TouchableOpacity>
        <Text style={styles.title}>Edit profile</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.avatarSection}>
          <View style={styles.avatarCircle}>
            {avatarUri ? (
              <Image source={{ uri: avatarUri }} style={styles.avatarImage} />
            ) : (
              <Text style={styles.avatarInitial}>{fullName?.charAt(0)?.toUpperCase() || 'U'}</Text>
            )}
          </View>
          <View style={styles.photoBtnRow}>
            <TouchableOpacity style={styles.photoBtn} onPress={takeLivePhoto}>
              <Ionicons name="camera-outline" size={18} color={Colors.primaryGreen} />
              <Text style={styles.photoBtnText}>Take photo</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.photoBtn} onPress={pickFromGallery}>
              <Ionicons name="images-outline" size={18} color={Colors.primaryGreen} />
              <Text style={styles.photoBtnText}>Gallery</Text>
            </TouchableOpacity>
          </View>
        </View>

        <Input label="Full name" value={fullName} onChangeText={setFullName} placeholder="Your full name" />
        <Text style={styles.note}>Phone number and account type are managed by your verified account.</Text>
        <Button title="Save changes" onPress={save} loading={loading} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: Spacing.base },
  title: { color: Colors.ink, fontSize: 18, fontWeight: '700' },
  content: { padding: Spacing.base },
  avatarSection: { alignItems: 'center', marginBottom: Spacing.lg },
  avatarCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: Colors.primaryGreen,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: Colors.white,
    ...Shadows.card,
  },
  avatarImage: { width: '100%', height: '100%' },
  avatarInitial: { color: Colors.white, fontSize: 38, fontWeight: '700' },
  photoBtnRow: { flexDirection: 'row', gap: 12, marginTop: Spacing.md },
  photoBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.white,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    borderColor: Colors.line,
  },
  photoBtnText: { fontSize: 13, fontWeight: '600', color: Colors.primaryGreen },
  note: { color: Colors.muted, fontSize: 13, marginBottom: Spacing.lg },
});
