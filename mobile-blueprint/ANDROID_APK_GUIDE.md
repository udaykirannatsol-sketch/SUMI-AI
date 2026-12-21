# Install SUMI AI on Android

## Easiest Option: Install Directly on Phone (No APK Needed)
1. Open the deployed SUMI AI web link directly in **Google Chrome** on your Android phone (not inside the AI Studio preview frame).
2. Tap Chrome menu (**⋮**) → **Install app** (or **Add to Home screen**).
3. SUMI AI installs onto your home screen with its purple icon and opens full-screen like a native app.

## Build a Real `.apk` File (Without Android Studio)
1. Download the ZIP from SUMI AI and push the files to a **GitHub** repository.
2. In GitHub, open the **Actions** tab → **Build SUMI AI Android APK** → **Run workflow**.
3. When finished, download `sumi-ai-android-apk` and extract `app-debug.apk`.
4. Copy `app-debug.apk` to your Android phone and tap it to install.

## Build a Real `.apk` File (With Android Studio)
```bash
npm install
npm run build
npm install @capacitor/core @capacitor/cli @capacitor/android
npx cap add android
npx cap sync android
npx cap open android
```
Then click **Build → Build Bundle(s) / APK(s) → Build APK(s)**.

## Common "APK Not Installed" Fixes
- **Downloaded a `.zip` instead of `.apk`**: Android cannot install `.zip` files directly — extract and build the `.apk` using GitHub Actions or Android Studio above.
- **Install from unknown sources blocked**: Open **Settings → Apps → Install unknown apps → Files/Chrome → Allow from this source**.
- **Signature conflict**: Uninstall any older test copy of SUMI AI before installing a newly built APK.
- **Google Play Protect warning**: Tap **More details → Install anyway** for your own debug APK.
- **Backend URL Note**: In `capacitor.config.json`, add `"url": "https://YOUR_DEPLOYED_URL"` inside `server` so `/api/chat` and `/api/sarvam/*` connect securely over HTTPS.
