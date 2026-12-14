import React from 'react';
import { View, Image, StyleSheet } from 'react-native';
import { Colors, Shadows } from '../constants/theme';

const LOGO_SOURCE = require('../../assets/icon.png');

export default function BrandLogo({ size = 96, style }) {
  const borderRadius = Math.round(size * 0.24);
  const padding = Math.round(size * 0.08);

  return (
    <View
      style={[
        styles.container,
        {
          width: size,
          height: size,
          borderRadius,
          padding,
        },
        style,
      ]}
    >
      <Image source={LOGO_SOURCE} style={styles.image} resizeMode="contain" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.white,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.line,
    ...Shadows.card,
  },
  image: {
    width: '100%',
    height: '100%',
  },
});
