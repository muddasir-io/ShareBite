# Supabase project notes

The connected project uses the `public` tables `profiles`, `food_listings`, `reservations`, `orders`, `donations`, `donation_claims`, `notifications`, `reports`, and `saved_stores`. RLS is enabled on all nine tables.

The app currently calls these database-side functions:

- `create_listing_reservation(p_listing_id, p_quantity, p_total_price, p_payment_method)` – locks the listing row, validates stock, creates the reservation and order, reduces stock, and creates in-app notifications in one transaction.
- `claim_sharebite_free_listing(p_listing_id, p_quantity)` – claims free food from `food_listings` atomically and creates the corresponding reservation/order records.
- `sharebite_update_reservation_status(p_order_id, p_new_status)` – validates seller ownership and allowed status transitions, updates history, restores stock on cancellation, and notifies the buyer.

RLS helper functions live in the non-exposed `private` schema to avoid recursive policy checks. Public listing reads and authenticated participant reads use separate policies. The connected database changes were applied during this integration; see `../SUPABASE_SETUP.md` for required configuration and acceptance tests.

Do not disable RLS or expose service-role credentials in the mobile app. The three transactional functions intentionally use `SECURITY DEFINER`; each checks `auth.uid()`, and execute permission is revoked from `anon` and `public` and granted only to `authenticated` users. Supabase's security advisor may still flag authenticated execution of these functions as a warning because that is the mechanism used for the atomic transaction.
