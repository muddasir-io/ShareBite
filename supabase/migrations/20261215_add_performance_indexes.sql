-- ShareBite Performance Indexes Migration
-- Run this script in your Supabase Dashboard -> SQL Editor.

-- Enable trigram extension for fast ILIKE '%term%' searches on food_listings
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- 1. food_listings indexes (filtering, searching, sorting)
CREATE INDEX IF NOT EXISTS idx_food_listings_active_feed
  ON public.food_listings (is_active, status, expiry_date, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_food_listings_category_created
  ON public.food_listings (category, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_food_listings_seller_created
  ON public.food_listings (seller_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_food_listings_donation_created
  ON public.food_listings (is_free_donation, is_active, status, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_food_listings_title_trgm
  ON public.food_listings USING gin (title gin_trgm_ops);

CREATE INDEX IF NOT EXISTS idx_food_listings_description_trgm
  ON public.food_listings USING gin (description gin_trgm_ops);

CREATE INDEX IF NOT EXISTS idx_food_listings_store_name_trgm
  ON public.food_listings USING gin (store_name gin_trgm_ops);

-- 2. reservations indexes (filtering, sorting, lookups)
CREATE INDEX IF NOT EXISTS idx_reservations_buyer_status_created
  ON public.reservations (buyer_id, status, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_reservations_listing_created
  ON public.reservations (listing_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_reservations_order_id
  ON public.reservations (order_id);

-- 3. notifications indexes (filtering, sorting, unread count)
CREATE INDEX IF NOT EXISTS idx_notifications_user_created
  ON public.notifications (user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_notifications_user_unread
  ON public.notifications (user_id, is_read)
  WHERE is_read = false;

-- 4. saved_stores indexes (filtering, sorting, duplicate lookup)
CREATE INDEX IF NOT EXISTS idx_saved_stores_user_created
  ON public.saved_stores (user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_saved_stores_user_store
  ON public.saved_stores (user_id, store_name);

-- 5. profiles indexes (role filtering)
CREATE INDEX IF NOT EXISTS idx_profiles_account_type
  ON public.profiles (account_type);
