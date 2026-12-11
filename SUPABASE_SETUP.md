# ShareBite – Supabase setup and verification

## Environment

Create a local `.env` file in the same folder as `package.json` (do not commit or share it):

```env
EXPO_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
EXPO_PUBLIC_SUPABASE_KEY=YOUR_SUPABASE_PUBLISHABLE_KEY
```

Use the Supabase **publishable** key only. Never put a `service_role` or secret key in the Expo app. `.env.example` is a template; replace the placeholders locally.

## Supabase Auth

The app uses email + password for login and email OTP for signup verification. Signup collects the user's full name, email, password, and Buyer/Food seller role. Supabase sends a signup confirmation email containing a six-digit OTP; after verification, the profile is upserted using the authenticated user's metadata. Existing users log in with email + password and do not receive an OTP on every login.

In Supabase Dashboard, enable the Email provider and email signup confirmation. Set Email OTP length to 6. The Confirm signup email template must include `{{ .Token }}` so users receive a code rather than a magic link. Configure custom SMTP before public release because the default Supabase email sender is intended for limited testing and may restrict recipients and rate.

The app uses the Supabase publishable key in the local `.env`. Never place a secret/service-role key in an Expo application. Phone authentication and Twilio are not required for this flow.

## Database

The connected Supabase project already has the ShareBite core tables: `profiles`, `food_listings`, `reservations`, `orders`, `donations`, `donation_claims`, `notifications`, `reports`, and `saved_stores`, with RLS enabled. The app integration changes were applied to the connected project during this work. They add secure transactional RPCs for paid listing reservations and free-listing claims, participant-safe listing visibility, donation/profile policy helpers, and buyer notifications when sellers change reservation status.

Do not run the same dashboard SQL changes again blindly. Keep the connected project's migrations/backups as the source of truth. All exposed public tables must retain RLS; never disable RLS to make a screen work.

## Current feature boundaries

- Food listings, profiles, reservations, donation listings, donation claims, notifications, reports, and saved stores use Supabase.
- Free food created from either Add Food or Donate Food is stored as a free `food_listings` record, so buyers can discover and claim it from the same browse flow. Claims appear in My Donations and Orders.
- Cash, JazzCash, and Easypaisa are currently saved as the selected payment method. No live payment gateway or money transfer is implemented yet; do not describe these as completed online payments.
- The food image storage bucket exists, but the current Add Food screen does not yet include a photo picker/upload workflow. The image field remains optional.
- Nearby store directions open a Google Maps search. A fully interactive in-app map and distance calculation require seller coordinates and device testing.
- The old SQLite implementation is no longer used by the active app data path. The Expo SQLite dependency may still appear in `package.json`, but no active source file imports it; remove the dependency after device testing if desired.

## Run locally

```bash
npm install
npx expo start -c
```

Test on an Android device with the local `.env` configured. The source was syntax-checked after the integration pass, but a full Android runtime test and live SMS verification require your local Supabase credentials and device. Do not treat a successful JavaScript syntax check as proof that every runtime flow has passed.

## Required acceptance tests before release

1. Sign up as buyer with email/password; verify the six-digit email OTP; log out; log back in with email/password.
2. Sign up as food seller; create a paid listing and a free listing.
3. From a separate buyer account, browse listings, reserve a quantity, and confirm the seller sees it.
4. Try reserving more than the available quantity and confirm the database rejects it.
5. As seller, move a reservation through Preparing → Ready → Collected and confirm buyer notifications arrive.
6. Claim a free listing and a dedicated donation; confirm each reduces its own available quantity.
7. Create/read notifications, submit a report, save/remove a store, edit profile, and change password.
8. Sign out and confirm protected seller/account actions require authentication.
9. Test expired listings, zero-stock listings, network failures, and duplicate taps.
10. Verify payment handling and image upload separately before describing those integrations as complete.


## ShareBite Version 2 — Food photo storage

Version 2 requires a live camera photo for both paid food listings and free food donations. The app uploads the captured image to Supabase Storage and saves its public URL in `food_listings.image_url`.

Before testing image publishing in Supabase:

1. Open **Storage** in your Supabase project.
2. Create a bucket named **food-images**.
3. Set the bucket to **Public** so listing images can load in buyer-facing screens.
4. Add an authenticated upload policy that permits a signed-in user to upload only into their own folder. ShareBite stores files under `<auth-user-id>/<timestamp-random>.jpg`.

Example Storage policy for authenticated uploads (run in the Supabase SQL editor after creating the bucket):

```sql
create policy "ShareBite users upload food photos to own folder"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'food-images'
  and (storage.foldername(name))[1] = auth.uid()::text
);
```

If you already have a policy with the same name, do not create a duplicate. Review your existing Storage policies first. Keep the bucket public only for image viewing; upload remains restricted by the authenticated insert policy above.
