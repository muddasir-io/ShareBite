import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Colors, BorderRadius, Spacing, Shadows } from '../constants/theme';
import LazyImage from './LazyImage';
import { Ionicons } from '@expo/vector-icons';

export default function FoodCard({
  item,
  onPress,
  onReserve,
  compact = false,
  showStore = true,
}) {
  const isDonation = item.isFreedonation === 1 || item.discountedPrice === 0;
  const isExpiringSoon = item.expiryDate && isExpiringToday(item.expiryDate);
  const timeLeft = getTimeLeft(item.pickupTimeEnd);
  
  return (
    <TouchableOpacity
      style={[styles.card, compact && styles.compactCard]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      {/* Image placeholder */}
      <View style={[styles.imageContainer, compact && styles.compactImage]}>
        <LazyImage
          uri={item.imageUrl}
          width="100%"
          height={compact ? 100 : 140}
          resizeMode="contain"
          lazy
          placeholder={
            <View style={styles.imagePlaceholder}>
              <Ionicons name={getCategoryIcon(item.category)} size={compact ? 24 : 32} color={Colors.primaryGreen} />
            </View>
          }
        />
        {item.discount > 0 && !isDonation && (
          <View style={styles.discountBadge}>
            <Text style={styles.discountText}>Save {item.discount}%</Text>
          </View>
        )}
        {isDonation && (
          <View style={styles.freeBadge}>
            <Text style={styles.freeText}>FREE</Text>
          </View>
        )}
        {isExpiringSoon && (
          <View style={styles.urgentBadge}>
            <Ionicons name="time-outline" size={12} color={Colors.white} />
            <Text style={styles.urgentText}> Expiring soon</Text>
          </View>
        )}
      </View>
      
      {/* Content */}
      <View style={[styles.content, compact && styles.compactContent]}>
        <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
        
        {showStore && (
          <Text style={styles.store} numberOfLines={1}>
            {item.storeName}{item.storeDistance ? ` · ${item.storeDistance}` : ''}
          </Text>
        )}
        
        {/* Price */}
        <View style={styles.priceRow}>
          {isDonation ? (
            <Text style={styles.freeLabel}>FREE DONATION</Text>
          ) : (
            <>
              <Text style={styles.price}>Rs. {item.discountedPrice}</Text>
              {item.originalPrice > item.discountedPrice && (
                <Text style={styles.originalPrice}> Rs. {item.originalPrice}</Text>
              )}
            </>
          )}
        </View>
        
        {/* Info row */}
        <View style={styles.infoRow}>
          <Text style={styles.infoText}>
            {item.quantityAvailable} left · {isDonation ? '' : `Save ${item.discount}%`}
          </Text>
        </View>
        
        {/* Pickup time */}
        <View style={styles.pickupRow}>
          <Ionicons name="time-outline" size={12} color={Colors.muted} />
          <Text style={styles.pickupText}>
            Pickup today{'\n'}{formatTime(item.pickupTimeStart)}–{formatTime(item.pickupTimeEnd)}
          </Text>
        </View>

        {/* Action button */}
        <TouchableOpacity
          style={[styles.reserveButton, isDonation && styles.claimButton]}
          onPress={(e) => {
            e.stopPropagation();
            onReserve && onReserve(item);
          }}
        >
          <Text style={styles.reserveText}>{isDonation ? 'Claim free' : 'Reserve'}</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
}

function getCategoryIcon(category) {
  switch (category) {
    case 'Bakery & Cafe': return 'cafe-outline';
    case 'Meals': return 'restaurant-outline';
    case 'Groceries': return 'basket-outline';
    case 'Snacks': return 'fast-food-outline';
    case 'Drinks': return 'beer-outline';
    default: return 'nutrition-outline';
  }
}

function isExpiringToday(expiryDate) {
  const today = new Date();
  const expiry = new Date(expiryDate);
  return today.toDateString() === expiry.toDateString();
}

function getTimeLeft(pickupTimeEnd) {
  if (!pickupTimeEnd) return null;
  const [hours, minutes] = pickupTimeEnd.split(':').map(Number);
  const now = new Date();
  const end = new Date();
  end.setHours(hours, minutes, 0);
  const diff = end - now;
  if (diff <= 0) return null;
  const h = Math.floor(diff / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  return `${h}h ${m}m`;
}

function formatTime(time) {
  if (!time) return '';
  const [hours, minutes] = time.split(':').map(Number);
  const period = hours >= 12 ? 'PM' : 'AM';
  const displayHours = hours > 12 ? hours - 12 : hours === 0 ? 12 : hours;
  return `${displayHours}${minutes > 0 ? ':' + String(minutes).padStart(2, '0') : ''} ${period}`;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.sm,
    overflow: 'hidden',
    marginBottom: Spacing.base,
    ...Shadows.card,
  },
  compactCard: {
    flexDirection: 'row',
    height: 140,
  },
  imageContainer: {
    height: 160,
    backgroundColor: Colors.pale,
    position: 'relative',
  },
  compactImage: {
    width: 120,
    height: '100%',
  },
  imagePlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.pale,
  },
  discountBadge: {
    position: 'absolute',
    top: Spacing.sm,
    left: Spacing.sm,
    backgroundColor: Colors.orange,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.sm,
  },
  discountText: {
    color: Colors.white,
    fontSize: 12,
    fontWeight: '700',
  },
  freeBadge: {
    position: 'absolute',
    top: Spacing.sm,
    left: Spacing.sm,
    backgroundColor: Colors.primaryGreen,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.sm,
  },
  freeText: {
    color: Colors.white,
    fontSize: 12,
    fontWeight: '700',
  },
  urgentBadge: {
    position: 'absolute',
    top: Spacing.sm,
    right: Spacing.sm,
    backgroundColor: Colors.error,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.sm,
    flexDirection: 'row',
    alignItems: 'center',
  },
  urgentText: {
    color: Colors.white,
    fontSize: 10,
    fontWeight: '600',
  },
  content: {
    padding: Spacing.md,
  },
  compactContent: {
    flex: 1,
    padding: Spacing.md,
    justifyContent: 'space-between',
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.ink,
    marginBottom: 2,
  },
  store: {
    fontSize: 13,
    color: Colors.muted,
    marginBottom: Spacing.xs,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  price: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.primaryGreen,
  },
  originalPrice: {
    fontSize: 14,
    color: Colors.muted,
    textDecorationLine: 'line-through',
    marginLeft: Spacing.sm,
  },
  freeLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.primaryGreen,
  },
  infoRow: {
    marginBottom: Spacing.xs,
  },
  infoText: {
    fontSize: 12,
    color: Colors.orange,
    fontWeight: '600',
  },
  pickupRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: Spacing.sm,
  },
  pickupText: {
    fontSize: 12,
    color: Colors.muted,
    marginLeft: Spacing.xs,
    lineHeight: 16,
  },
  reserveButton: {
    backgroundColor: Colors.primaryGreen,
    borderRadius: BorderRadius.sm,
    paddingVertical: Spacing.sm,
    alignItems: 'center',
  },
  claimButton: {
    backgroundColor: Colors.orange,
  },
  reserveText: {
    color: Colors.white,
    fontSize: 14,
    fontWeight: '600',
  },
});
