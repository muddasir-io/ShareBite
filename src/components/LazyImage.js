import React, { useEffect, useState } from 'react';
import { View, Image, StyleSheet, InteractionManager } from 'react-native';
import { Colors } from '../constants/theme';

/**
 * Fixed-size image wrapper that prevents layout jump and defers below-the-fold
 * image mounting until after initial interactions/render.
 */
export default function LazyImage({
  uri,
  source,
  width = '100%',
  height = 190,
  borderRadius = 0,
  resizeMode = 'contain',
  lazy = false,
  style,
  placeholder,
}) {
  const [shouldLoad, setShouldLoad] = useState(!lazy);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!lazy || shouldLoad) return;
    const task = InteractionManager.runAfterInteractions(() => {
      setShouldLoad(true);
    });
    return () => task?.cancel?.();
  }, [lazy, shouldLoad]);

  const imgSource = source || (uri ? { uri } : null);

  return (
    <View style={[styles.container, { width, height, borderRadius }, style]}>
      {!loaded && placeholder ? <View style={styles.placeholder}>{placeholder}</View> : null}
      {shouldLoad && imgSource ? (
        <Image
          source={imgSource}
          style={[styles.image, { borderRadius }]}
          resizeMode={resizeMode}
          onLoadEnd={() => setLoaded(true)}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.pale,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholder: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
  },
});
