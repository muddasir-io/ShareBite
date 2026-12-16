import React, { useEffect, useRef, useState } from 'react';
import { View, StyleSheet, Animated, Easing } from 'react-native';
import { BottomTabBar } from 'expo-router/build/layouts/Tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '../constants/theme';

export default function ShareBiteTabBar(props) {
  const { state, descriptors } = props;
  const insets = useSafeAreaInsets();
  const bottomInset = Math.max(insets.bottom, 8);
  const [barWidth, setBarWidth] = useState(0);
  const indicatorX = useRef(new Animated.Value(0)).current;
  const hasInitializedRef = useRef(false);

  const visibleRoutes = (state?.routes || []).filter(
    (route) => !descriptors?.[route.key]?.options?.hidden
  );
  const activeRouteKey = state?.routes?.[state.index]?.key;
  const activeIndex = visibleRoutes.findIndex((route) => route.key === activeRouteKey);

  const tabCount = visibleRoutes.length || 1;
  const tabWidth = barWidth > 0 ? barWidth / tabCount : 0;
  const indicatorWidth = tabWidth > 0 ? Math.min(44, Math.max(24, tabWidth * 0.48)) : 0;

  useEffect(() => {
    if (tabWidth <= 0 || activeIndex < 0) return;
    const targetX = activeIndex * tabWidth + (tabWidth - indicatorWidth) / 2;

    if (!hasInitializedRef.current) {
      hasInitializedRef.current = true;
      indicatorX.setValue(targetX);
      return;
    }

    Animated.timing(indicatorX, {
      toValue: targetX,
      duration: 220,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [activeIndex, tabWidth, indicatorWidth, indicatorX]);

  return (
    <View
      style={styles.wrapper}
      onLayout={(e) => setBarWidth(e.nativeEvent.layout.width)}
    >
      <BottomTabBar {...props} />
      {tabWidth > 0 && activeIndex >= 0 && (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.indicator,
            {
              width: indicatorWidth,
              bottom: bottomInset,
              transform: [{ translateX: indicatorX }],
            },
          ]}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'relative',
    backgroundColor: Colors.tabBarBackground,
  },
  indicator: {
    position: 'absolute',
    left: 0,
    height: 3,
    borderRadius: 2,
    backgroundColor: Colors.primaryGreen,
  },
});
