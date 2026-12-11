import React, { useRef, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal, Image, ActivityIndicator, Alert } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, Spacing, BorderRadius } from '../constants/theme';

/**
 * Food listing photos must be taken live with the device camera.
 * This component deliberately does not offer gallery/file selection.
 */
export default function LiveFoodCamera({ photoUri, onPhotoTaken, required = true }) {
  const cameraRef = useRef(null);
  const insets = useSafeAreaInsets();
  const bottomInset = Math.max(insets.bottom, 16);
  const [permission, requestPermission] = useCameraPermissions();
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);
  const [capturedUri, setCapturedUri] = useState(null);
  const [takingPhoto, setTakingPhoto] = useState(false);

  const openCamera = async () => {
    try {
      if (!permission?.granted) {
        const result = await requestPermission();
        if (!result?.granted) {
          Alert.alert('Camera permission needed', 'Allow ShareBite to use your camera in Android settings to take a food photo.');
          return;
        }
      }
      setCapturedUri(null);
      setCameraReady(false);
      setCameraOpen(true);
    } catch (error) {
      Alert.alert('Camera error', error?.message || 'Could not open the camera. Please try again.');
    }
  };

  const takePhoto = async () => {
    if (!cameraRef.current || !cameraReady || takingPhoto) return;
    setTakingPhoto(true);
    try {
      const photo = await cameraRef.current.takePictureAsync({ quality: 0.82, skipProcessing: false });
      if (!photo?.uri) throw new Error('Camera did not return a photo. Please try again.');
      setCapturedUri(photo.uri);
    } catch (error) {
      Alert.alert('Photo failed', error?.message || 'Unable to take photo.');
    } finally {
      setTakingPhoto(false);
    }
  };

  const usePhoto = () => {
    if (!capturedUri) return;
    onPhotoTaken(capturedUri);
    setCameraOpen(false);
  };

  return (
    <View style={styles.wrapper}>
      <TouchableOpacity style={styles.captureButton} onPress={openCamera} activeOpacity={0.8}>
        <Ionicons name="camera" size={22} color={Colors.white} />
        <Text style={styles.captureButtonText}>{photoUri ? 'Retake live food photo' : 'Open camera and take food photo'}</Text>
      </TouchableOpacity>
      {photoUri ? (
        <View style={styles.previewWrap}>
          <Image source={{ uri: photoUri }} style={styles.preview} resizeMode="contain" />
          <Text style={styles.previewCaption}>Live photo attached</Text>
        </View>
      ) : (
        <Text style={styles.hint}>{required ? 'Required: take a new photo of the food before publishing.' : 'Take a live photo of your food.'}</Text>
      )}

      <Modal visible={cameraOpen} animationType="slide" onRequestClose={() => setCameraOpen(false)}>
        <View style={[styles.cameraScreen, { paddingTop: insets.top }]}>
          {capturedUri ? (
            <>
              <Image source={{ uri: capturedUri }} style={styles.cameraPreview} resizeMode="contain" />
              <View style={[styles.cameraActions, { paddingBottom: bottomInset, height: 84 + bottomInset }]}>
                <TouchableOpacity style={styles.secondaryButton} onPress={() => { setCapturedUri(null); setCameraReady(false); }}>
                  <Text style={styles.secondaryText}>Retake</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.primaryButton} onPress={usePhoto}>
                  <Text style={styles.primaryText}>Use photo</Text>
                </TouchableOpacity>
              </View>
            </>
          ) : (
            <>
              <CameraView
                ref={cameraRef}
                style={styles.camera}
                facing="back"
                mode="picture"
                onCameraReady={() => setCameraReady(true)}
                onMountError={(event) => Alert.alert('Camera unavailable', event?.message || 'Camera could not start.')}
              />
              <View style={[styles.cameraActions, { paddingBottom: bottomInset, height: 84 + bottomInset }]}>
                <TouchableOpacity style={styles.secondaryButton} onPress={() => setCameraOpen(false)}>
                  <Text style={styles.secondaryText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.shutter, (!cameraReady || takingPhoto) && styles.disabledShutter]} onPress={takePhoto} disabled={!cameraReady || takingPhoto}>
                  {takingPhoto ? <ActivityIndicator color={Colors.white} /> : <Ionicons name="camera" size={28} color={Colors.white} />}
                </TouchableOpacity>
                <View style={{ width: 72 }} />
              </View>
              {!cameraReady && <Text style={styles.cameraLoading}>Starting camera…</Text>}
            </>
          )}
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { marginBottom: Spacing.base },
  captureButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, backgroundColor: Colors.primaryGreen, borderRadius: BorderRadius.sm, paddingVertical: 14, paddingHorizontal: 12 },
  captureButtonText: { color: Colors.white, fontWeight: '600', fontSize: 14, textAlign: 'center', flexShrink: 1 },
  hint: { color: Colors.muted, fontSize: 12, marginTop: 8 },
  previewWrap: { marginTop: 10, backgroundColor: Colors.pale, borderRadius: BorderRadius.sm, overflow: 'hidden' },
  preview: { width: '100%', height: 190, backgroundColor: Colors.pale },
  previewCaption: { color: Colors.primaryGreen, fontSize: 12, fontWeight: '600', padding: 8, textAlign: 'center' },
  cameraScreen: { flex: 1, backgroundColor: '#101010', justifyContent: 'center' },
  camera: { flex: 1 },
  cameraPreview: { flex: 1, width: '100%', backgroundColor: '#101010' },
  cameraActions: { height: 100, paddingHorizontal: 24, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#101010' },
  secondaryButton: { minWidth: 72, paddingVertical: 12, paddingHorizontal: 14, borderRadius: 24, backgroundColor: '#303030', alignItems: 'center' },
  secondaryText: { color: Colors.white, fontWeight: '600' },
  primaryButton: { minWidth: 100, paddingVertical: 12, paddingHorizontal: 18, borderRadius: 24, backgroundColor: Colors.primaryGreen, alignItems: 'center' },
  primaryText: { color: Colors.white, fontWeight: '700' },
  shutter: { width: 64, height: 64, borderRadius: 32, borderWidth: 5, borderColor: Colors.white, backgroundColor: Colors.primaryGreen, alignItems: 'center', justifyContent: 'center' },
  disabledShutter: { opacity: 0.45 },
  cameraLoading: { color: Colors.white, textAlign: 'center', padding: 8 },
});
