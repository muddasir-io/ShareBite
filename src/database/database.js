import { supabase } from '../lib/supabase';
import {
  CACHE_TTL,
  getCached,
  setCached,
  invalidateCache,
  invalidateCachePrefix,
} from '../utils/cache';

export function invalidateProfileCache(userId) {
  if (userId) invalidateCache(`profile:${userId}`);
}

export function invalidateListingCaches() {
  invalidateCachePrefix('listings:');
  invalidateCachePrefix('listing:');
  invalidateCachePrefix('donations:');
  invalidateCachePrefix('sellerListings:');
  invalidateCachePrefix('sellerDonations:');
  invalidateCache('nearbyStores');
}

const throwIfError = ({ data, error }) => {
  if (error) throw error;
  return data;
};

const profileFromRow = (p) => p ? ({
  id: p.id,
  fullName: p.full_name,
  phone: p.phone,
  email: p.email,
  role: p.account_type || 'buyer',
  avatarUrl: p.avatar_url,
  storeName: p.store_name,
  storeDistance: p.store_distance,
  storeRating: p.store_rating,
  createdAt: p.created_at,
}) : null;

const listingFromRow = (f) => f ? ({
  id: f.id,
  sellerId: f.seller_id,
  name: f.title,
  title: f.title,
  description: f.description,
  category: f.category,
  imageUrl: f.image_url,
  originalPrice: Number(f.original_price || 0),
  discountedPrice: Number(f.discounted_price || 0),
  quantityTotal: Number(f.quantity_total ?? f.quantity ?? 0),
  quantityAvailable: Number(f.quantity_available ?? f.quantity ?? 0),
  discount: Number(f.discount || 0),
  storeName: f.store_name,
  storeDistance: f.store_distance,
  storeRating: f.store_rating == null ? null : Number(f.store_rating),
  pickupTimeStart: f.pickup_time_start,
  pickupTimeEnd: f.pickup_time_end,
  pickupInfo: f.pickup_info || [f.pickup_time_start, f.pickup_time_end].filter(Boolean).join('–') || null,
  expiryDate: f.expiry_date,
  storageInfo: f.storage_instructions,
  isFreedonation: !!f.is_free_donation,
  isDonation: !!f.is_free_donation,
  isActive: f.is_active && f.status === 'active',
  latitude: f.latitude,
  longitude: f.longitude,
  createdAt: f.created_at,
  status: f.status,
  unit: f.unit,
}) : null;

const donationFromRow = (d) => d ? ({
  id: d.id,
  sellerId: d.seller_id,
  name: d.name,
  category: d.category,
  description: d.description,
  imageUrl: d.image_url,
  quantityTotal: Number(d.quantity_total || 0),
  quantityAvailable: Number(d.quantity_available || 0),
  expiryDate: d.expiry_date,
  pickupInfo: d.pickup_info,
  storageInfo: d.storage_info,
  storeName: d.store_name,
  latitude: d.latitude,
  longitude: d.longitude,
  isActive: d.is_active,
  createdAt: d.created_at,
}) : null;

const reservationFromRow = (r) => {
  if (!r) return null;
  const f = r.food_listings ? listingFromRow(r.food_listings) : null;
  const history = Array.isArray(r.status_history) ? r.status_history : [];
  return {
    id: r.id,
    orderId: r.order_id,
    userId: r.buyer_id,
    buyerId: r.buyer_id,
    listingId: r.listing_id,
    quantity: Number(r.quantity),
    totalPrice: Number(r.total_price),
    paymentMethod: r.payment_method,
    status: r.status,
    statusHistory: JSON.stringify(history),
    qrCode: r.qr_code,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
    ...(f ? {
      sellerId: f.sellerId,
      foodName: f.name,
      storeName: f.storeName,
      originalPrice: f.originalPrice,
      discountedPrice: f.discountedPrice,
      discount: f.discount,
      pickupTimeStart: f.pickupTimeStart,
      pickupTimeEnd: f.pickupTimeEnd,
      imageUrl: f.imageUrl,
      category: f.category,
      foodDescription: f.description,
    } : {}),
    ...(r.profiles ? { buyerName: r.profiles.full_name, buyerPhone: r.profiles.phone } : {}),
  };
};

const listingColumns = {
  sellerId: 'seller_id', name: 'title', title: 'title', description: 'description', category: 'category',
  imageUrl: 'image_url', originalPrice: 'original_price', discountedPrice: 'discounted_price',
  quantityTotal: 'quantity_total', quantityAvailable: 'quantity_available', discount: 'discount',
  storeName: 'store_name', storeDistance: 'store_distance', storeRating: 'store_rating',
  pickupTimeStart: 'pickup_time_start', pickupTimeEnd: 'pickup_time_end', pickupInfo: 'pickup_info', expiryDate: 'expiry_date',
  storageInfo: 'storage_instructions', isFreedonation: 'is_free_donation', isDonation: 'is_free_donation',
  isActive: 'is_active', latitude: 'latitude', longitude: 'longitude', unit: 'unit',
};

export async function getDatabase() {
  const { data, error } = await supabase.auth.getSession();
  if (error) throw error;
  return data;
}

export async function createUser(fullName, phone, email, password, role = 'buyer') {
  const { data, error } = await supabase.auth.signUp({
    phone,
    password,
    options: { data: { full_name: fullName, phone, email, account_type: role } },
  });
  if (error) throw error;
  if (!data.user) throw new Error('Account could not be created. Please try again.');
  if (!data.session) return { requiresVerification: true, userId: data.user.id };
  return data.user.id;
}

export async function loginUser(phone, password) {
  const { data, error } = await supabase.auth.signInWithPassword({ phone, password });
  if (error) throw error;
  return getUserById(data.user.id);
}

export async function getUserById(id, { forceRefresh = false } = {}) {
  if (!id) return null;
  const cacheKey = `profile:${id}`;
  if (!forceRefresh) {
    const cached = getCached(cacheKey);
    if (cached) return cached;
  }
  const { data, error } = await supabase.from('profiles').select('*').eq('id', id).maybeSingle();
  if (error) throw error;
  return setCached(cacheKey, profileFromRow(data), CACHE_TTL.LONG);
}

export async function getFoodListings(category = null, searchQuery = null, { forceRefresh = false } = {}) {
  const normalizedSearch = searchQuery?.trim() || '';
  const cacheKey = `listings:${category || 'All'}:${normalizedSearch}`;
  if (!forceRefresh && !normalizedSearch) {
    const cached = getCached(cacheKey);
    if (cached) return cached;
  }
  let query = supabase.from('food_listings').select('*').eq('is_active', true)
    .eq('status', 'active').gt('quantity_available', 0).gte('expiry_date', new Date().toISOString())
    .order('created_at', { ascending: false });
  if (category && category !== 'All') query = query.eq('category', category);
  if (normalizedSearch) {
    const term = normalizedSearch.replace(/[,%()]/g, ' ');
    query = query.or(`title.ilike.%${term}%,description.ilike.%${term}%,store_name.ilike.%${term}%`);
  }
  const result = (throwIfError(await query) || []).map(listingFromRow);
  if (!normalizedSearch) setCached(cacheKey, result, CACHE_TTL.MEDIUM);
  return result;
}

export async function getFoodListingById(id, { forceRefresh = false } = {}) {
  if (!id) return null;
  const cacheKey = `listing:${id}`;
  if (!forceRefresh) {
    const cached = getCached(cacheKey);
    if (cached) return cached;
  }
  const result = listingFromRow(throwIfError(await supabase.from('food_listings').select('*').eq('id', id).maybeSingle()));
  return setCached(cacheKey, result, CACHE_TTL.MEDIUM);
}

export async function getDonationListings({ forceRefresh = false } = {}) {
  const cacheKey = 'donations:all';
  if (!forceRefresh) {
    const cached = getCached(cacheKey);
    if (cached) return cached;
  }
  const rows = throwIfError(await supabase.from('food_listings').select('*').eq('is_free_donation', true)
    .eq('is_active', true).eq('status', 'active').gt('quantity_available', 0)
    .gte('expiry_date', new Date().toISOString()).order('created_at', { ascending: false }));
  return setCached(cacheKey, (rows || []).map(listingFromRow), CACHE_TTL.MEDIUM);
}

export async function getSellerListings(sellerId, { forceRefresh = false } = {}) {
  if (!sellerId) return [];
  const cacheKey = `sellerListings:${sellerId}`;
  if (!forceRefresh) {
    const cached = getCached(cacheKey);
    if (cached) return cached;
  }
  const rows = throwIfError(await supabase.from('food_listings').select('*').eq('seller_id', sellerId).order('created_at', { ascending: false }));
  return setCached(cacheKey, (rows || []).map(listingFromRow), CACHE_TTL.SHORT);
}


export async function uploadFoodImage(photoUri, userId) {
  if (!photoUri || !userId) throw new Error('Take a food photo and sign in before publishing.');
  const response = await fetch(photoUri);
  if (!response.ok) throw new Error('Could not read the captured photo.');
  const arrayBuffer = await response.arrayBuffer();
  if (!arrayBuffer || arrayBuffer.byteLength === 0) throw new Error('Captured photo is empty.');
  const path = `${userId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`;
  const { data, error } = await supabase.storage.from('food-images').upload(path, arrayBuffer, {
    contentType: 'image/jpeg',
    cacheControl: '3600',
    upsert: false,
  });
  if (error) throw new Error(`Photo upload failed: ${error.message}. Check the Supabase food-images storage bucket and upload policy.`);
  const { data: publicData } = supabase.storage.from('food-images').getPublicUrl(data.path);
  if (!publicData?.publicUrl) throw new Error('Photo uploaded but its public URL could not be created.');
  return publicData.publicUrl;
}

export async function uploadAvatarImage(photoUri, userId) {
  if (!photoUri || !userId) throw new Error('Select a profile photo and sign in first.');
  const response = await fetch(photoUri);
  if (!response.ok) throw new Error('Could not read the selected photo.');
  const arrayBuffer = await response.arrayBuffer();
  if (!arrayBuffer || arrayBuffer.byteLength === 0) throw new Error('Selected photo is empty.');
  const path = `${userId}/avatar-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`;
  const { data, error } = await supabase.storage.from('food-images').upload(path, arrayBuffer, {
    contentType: 'image/jpeg',
    cacheControl: '3600',
    upsert: false,
  });
  if (error) throw new Error(`Profile photo upload failed: ${error.message}`);
  const { data: publicData } = supabase.storage.from('food-images').getPublicUrl(data.path);
  if (!publicData?.publicUrl) throw new Error('Profile photo uploaded but its public URL could not be created.');
  return publicData.publicUrl;
}

export async function createFoodListing(listing) {
  const payload = {};
  Object.entries(listing).forEach(([key, value]) => {
    const column = listingColumns[key];
    if (column) payload[column] = value;
  });
  payload.seller_id = listing.sellerId;
  payload.title = listing.name || listing.title;
  payload.quantity_total = listing.quantityTotal ?? listing.quantityAvailable;
  payload.quantity_available = listing.quantityAvailable ?? listing.quantityTotal;
  payload.quantity = listing.quantityTotal ?? listing.quantityAvailable;
  payload.unit = listing.unit || 'portion';
  payload.discount = listing.discount ?? (payload.original_price ? Math.round((1 - payload.discounted_price / payload.original_price) * 100) : 0);
  payload.is_free_donation = !!(listing.isDonation || listing.isFreedonation);
  payload.listing_type = payload.is_free_donation ? 'donation' : 'sale';
  payload.is_active = true;
  payload.status = 'active';
  const row = throwIfError(await supabase.from('food_listings').insert(payload).select('id').single());
  invalidateListingCaches();
  return row.id;
}

export async function updateListingQuantity(listingId, quantityReduced) {
  const row = throwIfError(await supabase.from('food_listings').select('quantity_available').eq('id', listingId).single());
  if (Number(row.quantity_available) < quantityReduced) throw new Error('Not enough quantity available');
  throwIfError(await supabase.from('food_listings').update({ quantity_available: Number(row.quantity_available) - quantityReduced }).eq('id', listingId));
  invalidateListingCaches();
}

export async function updateListing(id, updates) {
  const payload = {};
  Object.entries(updates).forEach(([key, value]) => {
    if (listingColumns[key] && value !== undefined) payload[listingColumns[key]] = value;
  });
  if (updates.quantityTotal !== undefined) {
    payload.quantity = updates.quantityTotal;
  }
  if (updates.isDonation !== undefined || updates.isFreedonation !== undefined) {
    const isDon = !!(updates.isDonation ?? updates.isFreedonation);
    payload.is_free_donation = isDon;
    payload.listing_type = isDon ? 'donation' : 'sale';
  }
  if (!Object.keys(payload).length) return;
  throwIfError(await supabase.from('food_listings').update(payload).eq('id', id));
  invalidateListingCaches();
}

export async function deleteListing(id) {
  const { error } = await supabase.from('food_listings').delete().eq('id', id);
  if (!error) {
    invalidateListingCaches();
    return;
  }
  // If reservations reference this listing (FK violation), deactivate it instead of failing.
  if (error.code === '23503') {
    throwIfError(
      await supabase
        .from('food_listings')
        .update({ is_active: false, status: 'inactive' })
        .eq('id', id)
    );
    invalidateListingCaches();
    return;
  }
  throw error;
}

export async function createReservation(userId, listingId, quantity, totalPrice, paymentMethod) {
  const { data, error } = await supabase.rpc('create_listing_reservation', {
    p_listing_id: listingId, p_quantity: quantity, p_total_price: totalPrice, p_payment_method: String(paymentMethod || 'cash').toLowerCase(),
  });
  if (error) throw error;
  invalidateListingCaches();
  return data;
}

export async function getUserReservations(userId, status = null) {
  let query = supabase.from('reservations').select('*, food_listings(*)').eq('buyer_id', userId).order('created_at', { ascending: false });
  if (status === 'active') query = query.in('status', ['placed', 'preparing', 'ready']);
  if (status === 'history') query = query.in('status', ['collected', 'cancelled']);
  return (throwIfError(await query) || []).map(reservationFromRow);
}

export async function getSellerReservations(sellerId) {
  const rows = throwIfError(await supabase.from('reservations').select('*, food_listings!inner(*)')
    .eq('food_listings.seller_id', sellerId).order('created_at', { ascending: false }));
  if (!rows?.length) return [];

  // Batch-load buyer profiles in a single query instead of N+1 per-row queries.
  const buyerIds = [...new Set(rows.map((r) => r.buyer_id).filter(Boolean))];
  const buyerMap = new Map();
  if (buyerIds.length > 0) {
    const buyers = throwIfError(await supabase.from('profiles').select('id,full_name,phone').in('id', buyerIds));
    (buyers || []).forEach((b) => buyerMap.set(b.id, b));
  }

  return rows.map((row) => {
    const reservation = reservationFromRow(row);
    const buyer = buyerMap.get(row.buyer_id);
    reservation.buyerName = buyer?.full_name || 'ShareBite member';
    reservation.buyerPhone = buyer?.phone || '';
    return reservation;
  });
}

export async function updateReservationStatus(orderId, newStatus) {
  if (newStatus === 'collected') {
    const [{ data: authData }, existing] = await Promise.all([
      supabase.auth.getUser(),
      supabase.from('reservations').select('buyer_id, food_listings(seller_id)').eq('order_id', orderId).maybeSingle(),
    ]);
    const currentUserId = authData?.user?.id;
    const row = existing?.data;
    if (row && currentUserId && row.buyer_id === currentUserId) {
      throw new Error('You cannot collect your own order.');
    }
    if (row && row.food_listings?.seller_id && row.buyer_id === row.food_listings.seller_id) {
      throw new Error('A user cannot collect an order for their own listing.');
    }
  }
  const { data, error } = await supabase.rpc('sharebite_update_reservation_status', {
    p_order_id: orderId,
    p_new_status: newStatus,
  });
  if (error) throw error;
  invalidateListingCaches();
  return data;
}

export async function updateReservationDetails(orderId, { quantity, paymentMethod }) {
  const existing = throwIfError(
    await supabase
      .from('reservations')
      .select('id, order_id, buyer_id, listing_id, quantity, total_price, payment_method, status, food_listings(discounted_price, is_free_donation, quantity_available)')
      .eq('order_id', orderId)
      .maybeSingle()
  );
  if (!existing) throw new Error('Order not found.');
  if (['collected', 'cancelled'].includes(existing.status)) {
    throw new Error('Completed or cancelled orders cannot be edited.');
  }

  const nextQty = quantity != null ? Math.max(1, parseInt(quantity, 10) || 1) : Number(existing.quantity);
  const oldQty = Number(existing.quantity);
  const diff = nextQty - oldQty;
  const listing = existing.food_listings;

  if (diff !== 0 && listing) {
    const avail = Number(listing.quantity_available || 0);
    if (diff > avail) {
      throw new Error(`Only ${avail} more portion(s) available.`);
    }
    throwIfError(
      await supabase
        .from('food_listings')
        .update({ quantity_available: Math.max(0, avail - diff) })
        .eq('id', existing.listing_id)
    );
  }

  const unitPrice = listing?.is_free_donation ? 0 : Number(listing?.discounted_price || 0);
  const nextTotal = listing ? unitPrice * nextQty : Number(existing.total_price);

  throwIfError(
    await supabase
      .from('reservations')
      .update({
        quantity: nextQty,
        total_price: nextTotal,
        ...(paymentMethod ? { payment_method: String(paymentMethod).toLowerCase() } : {}),
        updated_at: new Date().toISOString(),
      })
      .eq('order_id', orderId)
  );
  invalidateListingCaches();
}

export async function deleteReservation(orderId) {
  const existing = throwIfError(
    await supabase
      .from('reservations')
      .select('id, order_id, listing_id, quantity, status, food_listings(quantity_available)')
      .eq('order_id', orderId)
      .maybeSingle()
  );
  if (!existing) return;

  const isActive = ['placed', 'preparing', 'ready'].includes(existing.status);
  if (isActive && existing.listing_id && existing.food_listings) {
    const restoredQty = Number(existing.food_listings.quantity_available || 0) + Number(existing.quantity || 0);
    await supabase
      .from('food_listings')
      .update({ quantity_available: restoredQty })
      .eq('id', existing.listing_id);
  }

  const { error: deleteError } = await supabase
    .from('reservations')
    .delete()
    .eq('order_id', orderId);

  if (deleteError) {
    // Fallback to cancelling via RPC if RLS restricts hard delete on reservations
    await updateReservationStatus(orderId, 'cancelled');
  }
  invalidateListingCaches();
}

export async function getReservationByOrderId(orderId) {
  const row = throwIfError(await supabase.from('reservations').select('*, food_listings(*)').eq('order_id', orderId).maybeSingle());
  return reservationFromRow(row);
}

export async function getDonations() {
  return getDonationListings();
}

export async function createDonation(donation) {
  return createFoodListing({
    sellerId: donation.sellerId,
    name: donation.name,
    description: donation.description || '',
    category: donation.category,
    imageUrl: donation.imageUrl || null,
    originalPrice: 0,
    discountedPrice: 0,
    quantityTotal: donation.quantity,
    quantityAvailable: donation.quantity,
    discount: 100,
    storeName: donation.storeName || 'ShareBite Seller',
    storeDistance: null,
    storeRating: null,
    pickupInfo: donation.pickupInfo || null,
    pickupTimeStart: donation.pickupTimeStart || null,
    pickupTimeEnd: donation.pickupTimeEnd || null,
    expiryDate: donation.expiryDate,
    storageInfo: donation.storageInfo || null,
    isDonation: true,
  });
}

export async function claimFreeListing(listingId, quantity = 1) {
  const { data, error } = await supabase.rpc('claim_sharebite_free_listing', { p_listing_id: listingId, p_quantity: quantity });
  if (error) throw error;
  invalidateListingCaches();
  return data;
}

export async function claimDonation(donationId, userId, quantity = 1) {
  return claimFreeListing(donationId, quantity);
}

export async function getUserDonationClaims(userId) {
  const rows = throwIfError(await supabase.from('reservations').select('*, food_listings!inner(*)')
    .eq('buyer_id', userId).eq('food_listings.is_free_donation', true).order('created_at', { ascending: false }));
  return (rows || []).map((r) => {
    const listing = listingFromRow(r.food_listings);
    return {
      id: r.id,
      donationId: r.listing_id,
      userId: r.buyer_id,
      quantity: Number(r.quantity),
      status: r.status,
      createdAt: r.created_at,
      name: listing.name,
      category: listing.category,
      storeName: listing.storeName,
      pickupInfo: listing.pickupInfo,
      expiryDate: listing.expiryDate,
    };
  });
}

export async function getSellerDonations(sellerId, { forceRefresh = false } = {}) {
  if (!sellerId) return [];
  const cacheKey = `sellerDonations:${sellerId}`;
  if (!forceRefresh) {
    const cached = getCached(cacheKey);
    if (cached) return cached;
  }
  const rows = throwIfError(await supabase.from('food_listings').select('*').eq('seller_id', sellerId)
    .eq('is_free_donation', true).order('created_at', { ascending: false }));
  return setCached(cacheKey, (rows || []).map(listingFromRow), CACHE_TTL.SHORT);
}

export async function createNotification(userId, title, message, type, relatedId) {
  const { data: authData } = await supabase.auth.getUser();
  if (!authData.user || authData.user.id !== userId) return null;
  return throwIfError(await supabase.from('notifications').insert({ user_id: userId, title, message, type, related_id: relatedId == null ? null : String(relatedId) }));
}

export async function getUserNotifications(userId) {
  const rows = throwIfError(await supabase.from('notifications').select('*').eq('user_id', userId).order('created_at', { ascending: false }).limit(50));
  return (rows || []).map(n => ({ id: n.id, userId: n.user_id, title: n.title, message: n.message, type: n.type, relatedId: n.related_id, isRead: n.is_read, createdAt: n.created_at }));
}

export async function markNotificationRead(id) {
  return throwIfError(await supabase.from('notifications').update({ is_read: true }).eq('id', id));
}

export async function getUnreadNotificationCount(userId) {
  const { count, error } = await supabase.from('notifications').select('id', { count: 'exact', head: true }).eq('user_id', userId).eq('is_read', false);
  if (error) throw error;
  return count || 0;
}

export async function createReport(userId, reportType, description, relatedId = null) {
  return throwIfError(await supabase.from('reports').insert({ user_id: userId, report_type: reportType, description, related_id: relatedId == null ? null : String(relatedId) }));
}

export async function saveStore(userId, storeName, storeDistance, storeRating) {
  const { data: existing, error: lookupError } = await supabase.from('saved_stores').select('id').eq('user_id', userId).eq('store_name', storeName).maybeSingle();
  if (lookupError) throw lookupError;
  if (existing) return existing.id;
  const id = throwIfError(await supabase.from('saved_stores').insert({ user_id: userId, store_name: storeName, store_distance: storeDistance, store_rating: storeRating }).select('id').single()).id;
  invalidateCache(`savedStores:${userId}`);
  return id;
}

export async function getSavedStores(userId, { forceRefresh = false } = {}) {
  if (!userId) return [];
  const cacheKey = `savedStores:${userId}`;
  if (!forceRefresh) {
    const cached = getCached(cacheKey);
    if (cached) return cached;
  }
  const rows = throwIfError(await supabase.from('saved_stores').select('*').eq('user_id', userId).order('created_at', { ascending: false }));
  return setCached(
    cacheKey,
    (rows || []).map(s => ({ id: s.id, userId: s.user_id, storeName: s.store_name, storeDistance: s.store_distance, storeRating: s.store_rating == null ? null : Number(s.store_rating), createdAt: s.created_at })),
    CACHE_TTL.LONG
  );
}

export async function removeSavedStore(userId, storeName) {
  const res = throwIfError(await supabase.from('saved_stores').delete().eq('user_id', userId).eq('store_name', storeName));
  invalidateCache(`savedStores:${userId}`);
  return res;
}

export async function getNearbyStores({ forceRefresh = false } = {}) {
  const cacheKey = 'nearbyStores';
  if (!forceRefresh) {
    const cached = getCached(cacheKey);
    if (cached) return cached;
  }
  const rows = throwIfError(await supabase.from('food_listings').select('store_name,store_distance,store_rating,latitude,longitude')
    .eq('is_active', true).gt('quantity_available', 0));
  const stores = new Map();
  (rows || []).forEach((r) => {
    if (!r.store_name) return;
    const current = stores.get(r.store_name) || { storeName: r.store_name, storeDistance: r.store_distance, storeRating: r.store_rating, latitude: r.latitude, longitude: r.longitude, listingCount: 0 };
    current.listingCount += 1;
    stores.set(r.store_name, current);
  });
  return setCached(
    cacheKey,
    [...stores.values()].sort((a, b) => String(a.storeDistance || '').localeCompare(String(b.storeDistance || ''))),
    CACHE_TTL.MEDIUM
  );
}
