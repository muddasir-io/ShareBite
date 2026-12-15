import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { Alert, AppState } from 'react-native';
import { useAuth } from './AuthContext';
import {
  getUserNotifications,
  getUnreadNotificationCount,
  markNotificationRead,
  getUserReservations,
  createNotification,
  deleteReservation,
} from '../database/database';

const NotificationContext = createContext(null);
export const PICKUP_WINDOW_MS = 45 * 60 * 1000; // 45 minutes

export function NotificationProvider({ children }) {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const promptedOrdersRef = useRef(new Set());
  const acknowledgedOrdersRef = useRef(new Set());
  const isCheckingTimeoutRef = useRef(false);
  const currentUserIdRef = useRef(null);

  useEffect(() => {
    if (currentUserIdRef.current !== user?.id) {
      currentUserIdRef.current = user?.id || null;
      promptedOrdersRef.current.clear();
      acknowledgedOrdersRef.current.clear();
      isCheckingTimeoutRef.current = false;
    }
  }, [user?.id]);

  const loadNotifications = useCallback(async () => {
    if (!user?.id) {
      setNotifications([]);
      setUnreadCount(0);
      return [];
    }
    try {
      const [notifs, count] = await Promise.all([
        getUserNotifications(user.id),
        getUnreadNotificationCount(user.id),
      ]);
      setNotifications(notifs || []);
      setUnreadCount(count || 0);
      return notifs || [];
    } catch (error) {
      console.error('Error loading notifications:', error);
      return [];
    }
  }, [user]);

  const acknowledgeOrderTimeout = useCallback((orderId) => {
    if (orderId) acknowledgedOrdersRef.current.add(orderId);
  }, []);

  const cancelTimedOutOrder = useCallback(async (orderId) => {
    if (!orderId) return;
    acknowledgedOrdersRef.current.add(orderId);
    await deleteReservation(orderId);
    await loadNotifications();
  }, [loadNotifications]);

  const checkPickupTimeouts = useCallback(async () => {
    if (!user?.id || isCheckingTimeoutRef.current) return;
    if (AppState.currentState && AppState.currentState !== 'active') return;
    isCheckingTimeoutRef.current = true;
    try {
      const [activeOrders, existingNotifs] = await Promise.all([
        getUserReservations(user.id, 'active'),
        getUserNotifications(user.id),
      ]);
      const alreadyNotifiedIds = new Set(
        (existingNotifs || [])
          .filter((n) => n.type === 'pickup_timeout' && n.relatedId)
          .map((n) => n.relatedId)
      );
      const now = Date.now();
      for (const order of activeOrders || []) {
        if (!order?.createdAt || !order?.orderId) continue;
        if (
          acknowledgedOrdersRef.current.has(order.orderId) ||
          promptedOrdersRef.current.has(order.orderId)
        ) {
          continue;
        }
        const deadline = new Date(order.createdAt).getTime() + PICKUP_WINDOW_MS;
        if (now >= deadline) {
          promptedOrdersRef.current.add(order.orderId);
          if (!alreadyNotifiedIds.has(order.orderId)) {
            try {
              await createNotification(
                user.id,
                '45-Minute Pickup Reminder',
                `You have not collected "${order.foodName || 'your order'}" (#${order.orderId}) within 45 minutes. Please confirm if you will collect it or cancel.`,
                'pickup_timeout',
                order.orderId
              );
              await loadNotifications();
            } catch (_) {
              // Non-blocking
            }
          }

          Alert.alert(
            '45-Minute Pickup Reminder',
            `You haven't collected "${order.foodName || 'your order'}" (#${order.orderId}) within 45 minutes. Will you still collect this order?`,
            [
              {
                text: 'I will collect it',
                onPress: () => {
                  acknowledgeOrderTimeout(order.orderId);
                },
              },
              {
                text: "Don't want order",
                style: 'destructive',
                onPress: async () => {
                  try {
                    await cancelTimedOutOrder(order.orderId);
                    Alert.alert('Order Cancelled', `Order #${order.orderId} has been cancelled.`);
                  } catch (err) {
                    Alert.alert('Error', err?.message || 'Could not cancel order.');
                  }
                },
              },
            ]
          );
          break;
        }
      }
    } catch (error) {
      console.error('Error checking pickup timeouts:', error);
    } finally {
      isCheckingTimeoutRef.current = false;
    }
  }, [user, loadNotifications, acknowledgeOrderTimeout, cancelTimedOutOrder]);

  useEffect(() => {
    const notifTimer = setTimeout(() => {
      loadNotifications();
    }, 0);
    const timeoutTimer = setTimeout(() => {
      checkPickupTimeouts();
    }, 2500);
    const interval = setInterval(() => {
      loadNotifications();
      checkPickupTimeouts();
    }, 30000);
    return () => {
      clearTimeout(notifTimer);
      clearTimeout(timeoutTimer);
      clearInterval(interval);
    };
  }, [loadNotifications, checkPickupTimeouts]);

  async function markAsRead(notificationId) {
    try {
      await markNotificationRead(notificationId);
      await loadNotifications();
    } catch (error) {
      console.error('Error marking notification read:', error);
    }
  }

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        markAsRead,
        refreshNotifications: loadNotifications,
        acknowledgeOrderTimeout,
        cancelTimedOutOrder,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within NotificationProvider');
  }
  return context;
}
