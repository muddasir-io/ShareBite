import React, { useEffect, useRef, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated, Easing } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '../constants/theme';

export default function ShareBiteTabBar({ state, descriptors, navigation }) {
  const insets = useSafeAreaInsets();
  const bottomInset = Math.max(insets.bottom, 8);
  const [barWidth, setBarWidth] = useState(0);
  const indicatorX = useRef(new Animated.Value(0)).current;
  const hasInitializedRef = useRef(false);

  const visibleRoutes = state.routes.filter(
    (route) => descriptors[route.key]?.options?.href !== null
  );
  const activeRouteKey = state.routes[state.index]?.key;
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
      style={[
        styles.container,
        {
          height: 58 + bottomInset,
          paddingBottom: bottomInset,
        },
      ]}
      onLayout={(e) => setBarWidth(e.nativeEvent.layout.width)}
    >
      {visibleRoutes.map((route) => {
        const { options } = descriptors[route.key];
        const isFocused = route.key === activeRouteKey;
        const label =
          options.tabBarLabel !== undefined
            ? options.tabBarLabel
            : options.title !== undefined
              ? options.title
              : route.name;
        const color = isFocused ? Colors.primaryGreen : Colors.muted;

        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });
          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name, route.params);
          }
        };

        const onLongPress = () => {
          navigation.emit({
            type: 'tabLongPress',
            target: route.key,
          });
        };

        return (
          <TouchableOpacity
            key={route.key}
            accessibilityRole="button"
            accessibilityState={isFocused ? { selected: true } : {}}
            accessibilityLabel={options.tabBarAccessibilityLabel || label}
            onPress={onPress}
            onLongPress={onLongPress}
            activeOpacity={0.75}
            style={styles.tabItem}
          >
            {options.tabBarIcon ? options.tabBarIcon({ focused: isFocused, color, size: 24 }) : null}
            <Text style={[styles.label, { color }]} numberOfLines={1}>
              {label}
            </Text>
          </TouchableOpacity>
        );
      })}

      {tabWidth > 0 && activeIndex >= 0 && (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.indicator,
            {
              width: indicatorWidth,
              bottom: bottomInset + 2,
              transform: [{ translateX: indicatorX }],
            },
          ]}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: Colors.tabBarBackground,
    borderTopWidth: 1,
    borderTopColor: Colors.line,
    paddingTop: 6,
    position: 'relative',
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 6,
  },
  label: {
    fontSize: 12,
    fontWeight: '500',
    marginTop: 2,
  },
  indicator: {
    position: 'absolute',
    left: 0,
    height: 3,
    borderRadius: 2,
    backgroundColor: Colors.primaryGreen,
  },
});
