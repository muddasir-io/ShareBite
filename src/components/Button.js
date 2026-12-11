import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator, View } from 'react-native';
import { Colors, BorderRadius, Shadows, MIN_ACTION_HEIGHT } from '../constants/theme';

export default function Button({
  title,
  onPress,
  variant = 'primary', // primary, secondary, outline, text, orange
  size = 'default', // default, small, large
  loading = false,
  disabled = false,
  icon,
  style,
  textStyle,
  fullWidth = true,
}) {
  const getButtonStyle = () => {
    const base = [styles.button];
    
    switch (variant) {
      case 'primary':
        base.push(styles.primaryButton);
        break;
      case 'secondary':
        base.push(styles.secondaryButton);
        break;
      case 'outline':
        base.push(styles.outlineButton);
        break;
      case 'text':
        base.push(styles.textButton);
        break;
      case 'orange':
        base.push(styles.orangeButton);
        break;
      case 'danger':
        base.push(styles.dangerButton);
        break;
    }
    
    switch (size) {
      case 'small':
        base.push(styles.smallButton);
        break;
      case 'large':
        base.push(styles.largeButton);
        break;
    }
    
    if (fullWidth) base.push(styles.fullWidth);
    if (disabled || loading) base.push(styles.disabled);
    
    return base;
  };

  const getTextStyle = () => {
    const base = [styles.buttonText];
    
    switch (variant) {
      case 'primary':
      case 'orange':
      case 'danger':
        base.push(styles.primaryText);
        break;
      case 'secondary':
        base.push(styles.secondaryText);
        break;
      case 'outline':
        base.push(styles.outlineText);
        break;
      case 'text':
        base.push(styles.textOnlyText);
        break;
    }
    
    if (size === 'small') base.push(styles.smallText);
    
    return base;
  };

  return (
    <TouchableOpacity
      style={[...getButtonStyle(), style]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.7}
    >
      {loading ? (
        <ActivityIndicator color={variant === 'outline' || variant === 'text' ? Colors.primaryGreen : Colors.white} />
      ) : (
        <View style={styles.content}>
          {icon && <View style={styles.icon}>{icon}</View>}
          <Text style={[...getTextStyle(), textStyle]}>{title}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: MIN_ACTION_HEIGHT,
    borderRadius: BorderRadius.sm,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  primaryButton: {
    backgroundColor: Colors.primaryGreen,
    ...Shadows.button,
  },
  secondaryButton: {
    backgroundColor: Colors.pale,
  },
  outlineButton: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: Colors.primaryGreen,
  },
  textButton: {
    backgroundColor: 'transparent',
    paddingHorizontal: 8,
    minHeight: 36,
  },
  orangeButton: {
    backgroundColor: Colors.orange,
    ...Shadows.button,
  },
  dangerButton: {
    backgroundColor: Colors.error,
  },
  smallButton: {
    minHeight: 36,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: BorderRadius.sm,
  },
  largeButton: {
    minHeight: 56,
    paddingHorizontal: 32,
  },
  fullWidth: {
    width: '100%',
  },
  disabled: {
    opacity: 0.5,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    marginRight: 8,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  primaryText: {
    color: Colors.white,
  },
  secondaryText: {
    color: Colors.primaryGreen,
  },
  outlineText: {
    color: Colors.primaryGreen,
  },
  textOnlyText: {
    color: Colors.primaryGreen,
  },
  smallText: {
    fontSize: 14,
  },
});
