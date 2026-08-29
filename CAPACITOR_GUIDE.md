# Soundora - CapacitorJS Android APK Wrapping Guide

This guide explains how to wrap the Soundora React/Vite web application into a native Android APK using **CapacitorJS**.

---

### Prerequisites
1. **Node.js** (v18+ or v20+)
2. **Android Studio** (with Android SDK & Build Tools installed)
3. **Java JDK 17** or **OpenJDK 21**

---

### Step 1: Install Capacitor Dependencies
Run the following in the project root:

```bash
npm install @capacitor/core @capacitor/cli @capacitor/android
npm install @capacitor/app @capacitor/haptics @capacitor/status-bar @capacitor/filesystem
```

---

### Step 2: Initialize Capacitor Configuration
Initialize Capacitor for Soundora:

```bash
npx cap init "Soundora" "com.soundora.music" --web-dir "dist"
```

---

### Step 3: Configure `capacitor.config.json`
Ensure `capacitor.config.json` looks like this:

```json
{
  "appId": "com.soundora.music",
  "appName": "Soundora",
  "webDir": "dist",
  "bundledWebRuntime": false,
  "server": {
    "androidScheme": "https",
    "cleartext": true
  },
  "plugins": {
    "StatusBar": {
      "style": "DARK",
      "backgroundColor": "#121212"
    }
  },
  "android": {
    "allowMixedContent": true
  }
}
```

---

### Step 4: Build the Web App Production Bundle
```bash
npm run build
```

---

### Step 5: Add Android Platform & Sync
```bash
npx cap add android
npx cap sync android
```

---

### Step 6: Configure Android Audio & Background Playback Permissions
In `android/app/src/main/AndroidManifest.xml`, add the following permissions inside `<manifest>`:

```xml
<uses-permission android:name="android.permission.INTERNET" />
<uses-permission android:name="android.permission.WAKE_LOCK" />
<uses-permission android:name="android.permission.FOREGROUND_SERVICE" />
<uses-permission android:name="android.permission.FOREGROUND_SERVICE_MEDIA_PLAYBACK" />
```

---

### Step 7: Open in Android Studio & Generate APK
```bash
npx cap open android
```

In Android Studio:
1. Wait for Gradle sync to finish.
2. Go to **Build** > **Build Bundle(s) / APK(s)** > **Build APK(s)**.
3. Once completed, click **Locate** to get your installable `app-debug.apk` file!
4. For release: Go to **Build** > **Generate Signed Bundle / APK** and follow the keystore signing wizard.

---

### Quick One-Liner for Updates
Whenever you make updates to the code, run:
```bash
npm run build && npx cap sync android
```
