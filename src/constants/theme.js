// ShareBite Color System
// Primary green lightened 15% from #164D2B → #39684B
// 60% Cream/Light Background — 30% Green — 10% Orange Accent

export const Colors = {
  // Primary colors
  primaryGreen: '#39684B',
  supportingGreen: '#216B3A',
  cream: '#F5F2E9',
  orange: '#F47C16',

  // Neutrals
  ink: '#182B20',
  muted: '#667369',
  line: '#E1E5DC',
  pale: '#E6EDE1',
  warm: '#FFF0DE',
  white: '#FFFFFF',

  // Semantic
  error: '#DC3545',
  success: '#28A745',
  warning: '#FFC107',
  info: '#17A2B8',

  // Transparency
  overlay: 'rgba(0,0,0,0.5)',
  greenOverlay: 'rgba(57,104,75,0.1)',
  orangeOverlay: 'rgba(244,124,22,0.1)',

  // Backgrounds
  background: '#F5F2E9',
  cardBackground: '#FFFFFF',
  inputBackground: '#FFFFFF',
  tabBarBackground: '#FFFFFF',

  // Text
  textPrimary: '#182B20',
  textSecondary: '#667369',
  textOnGreen: '#FFFFFF',
  textOnOrange: '#FFFFFF',
  textPrice: '#39684B',
  textOriginalPrice: '#667369',
  textDiscount: '#F47C16',
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const BorderRadius = {
  sm: 12,
  md: 20,
  lg: 28,
  full: 999,
};

export const Typography = {
  h1: {
    fontFamily: 'Inter_700Bold',
    fontSize: 28,
    lineHeight: 36,
    color: '#182B20',
  },
  h2: {
    fontFamily: 'Inter_700Bold',
    fontSize: 24,
    lineHeight: 32,
    color: '#182B20',
  },
  h3: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 20,
    lineHeight: 28,
    color: '#182B20',
  },
  h4: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 18,
    lineHeight: 24,
    color: '#182B20',
  },
  body: {
    fontFamily: 'Inter_400Regular',
    fontSize: 16,
    lineHeight: 24,
    color: '#182B20',
  },
  bodySmall: {
    fontFamily: 'Inter_400Regular',
    fontSize: 14,
    lineHeight: 20,
    color: '#667369',
  },
  caption: {
    fontFamily: 'Inter_400Regular',
    fontSize: 12,
    lineHeight: 16,
    color: '#667369',
  },
  button: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 16,
    lineHeight: 24,
    color: '#FFFFFF',
  },
  buttonSmall: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 14,
    lineHeight: 20,
    color: '#FFFFFF',
  },
  label: {
    fontFamily: 'Inter_500Medium',
    fontSize: 14,
    lineHeight: 20,
    color: '#182B20',
  },
  price: {
    fontFamily: 'Inter_700Bold',
    fontSize: 18,
    lineHeight: 24,
    color: '#39684B',
  },
  priceOriginal: {
    fontFamily: 'Inter_400Regular',
    fontSize: 14,
    lineHeight: 20,
    color: '#667369',
    textDecorationLine: 'line-through',
  },
  discount: {
    fontFamily: 'Inter_700Bold',
    fontSize: 14,
    lineHeight: 20,
    color: '#F47C16',
  },
  tabLabel: {
    fontFamily: 'Inter_500Medium',
    fontSize: 12,
    lineHeight: 16,
  },
};

export const Shadows = {
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  button: {
    shadowColor: '#39684B',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  bottomTab: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 8,
  },
};

export const MIN_ACTION_HEIGHT = 48;
