# ShareBite_version_2 — Change log

## Implemented in source

- Added Expo Camera SDK 58 support (`expo-camera ~58.0.14`) and camera permission configuration.
- Added a reusable live-camera capture component. It has no gallery or file-picker option.
- Add Food Listing and Donate Food now require a camera-captured photo before publishing.
- Captured photos are uploaded to the Supabase Storage bucket `food-images`; their public URL is saved to the listing's `image_url`.
- Home, Explore, reusable FoodCard, and Product Details now display saved food photos.
- Listing photos use `resizeMode="contain"` and wider/taller image areas to show the full food photo without cropping off the item.
- Normalized duplicated Android location permissions and added camera permission through Expo config.
- Added Supabase Storage bucket and authenticated upload policy setup guidance.

## Validation

- Parsed 42 JS/JSX source files with Babel parser: no syntax errors detected.
- Source/config inspection completed for camera flow, upload helper, and image display.
- A full EAS build and on-device Android runtime test were not run here.
- Camera and Storage functionality require a fresh native Android build and the `food-images` bucket/policy to be configured in Supabase.
- The uploaded ZIP's `.env` file was omitted from this version package to avoid distributing private project credentials. Copy your own `.env` into the extracted project root before running/building; do not share it publicly.

- Supabase client no longer throws immediately at module import when `.env` is absent; it logs a development warning and uses placeholder config so the app shell can launch. Real Supabase auth/data/storage still require the actual private URL and publishable key.


## Version 3 changes
- Interactive map in location picker; tapping selects coordinates and marker.
- Invalid login displays red inline `Incorrect email or password` instead of an alert.
- Removed Home Nearby stores section and redundant store fetch.
- Seller tab navigation provides Add/Sell Food shortcuts instead of My Orders; buyer navigation retains My Orders.

Android map setup: react-native-maps uses Google Maps on Android. Add a valid Maps SDK for Android API key to `expo.android.config.googleMaps.apiKey` in app.json before building; the current key is empty. Live map requires this key and a fresh native APK.


## Version 3.1 map update (OpenStreetMap)
- Replaced the native Google Maps view in Location Picker with Leaflet rendered in React Native WebView and OpenStreetMap tiles.
- Removed empty Google Maps API key settings from app.json; no Google Maps API key/billing activation is needed for this map implementation.
- Map taps select a coordinate and marker; preset and current-location selection move the map marker. Current-location detection still uses Expo Location permission.
- Added react-native-webview dependency. Map tiles and Leaflet assets require internet. Respect OpenStreetMap tile usage policy and attribution; public tile server is not intended for heavy production traffic.
- Source change only; not tested on a device or EAS-built in this session.
