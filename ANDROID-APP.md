# CONCORD AI Android app

This repository includes a native Android application with native screens for the CONCORD AI workspace. It connects directly to the existing CONCORD AI and DIMA ONE services; it does not embed the public website in a WebView.

- App name: CONCORD AI
- Android application ID: `com.dima.concordai`
- Minimum Android version: Android 6.0 (API 23)
- Website loaded by the app: https://dvoltty.github.io/concord-ai-by-dima/
- Network access is required. The app displays the live website and uses its existing account and AI services.
- Image/file selection from the Android device is supported through the system file picker.

## Build an APK using GitHub Actions

1. Open the repository's **Actions** tab.
2. Select **Build CONCORD AI Android APK**.
3. Select **Run workflow** and confirm.
4. Wait for the workflow to finish successfully.
5. Open the completed workflow run and download the artifact named **concord-ai-android-debug-apk**.
6. Extract the ZIP file to get `app-debug.apk`, then install it on an Android device.

A new APK build is also triggered automatically when files under `android-app/` or this workflow change.

## Build locally

Install Android Studio / Android SDK and Java 17, then run:

```bash
cd android-app
gradle assembleDebug
```

The APK is created at:

```
android-app/app/build/outputs/apk/debug/app-debug.apk
```

## Important notes

This is a debug APK for testing and direct installation. It is not a Play Store-signed release. A production release should use a private signing key stored in GitHub Actions secrets; never commit a keystore or signing passwords to this repository.

The app is an Android shell around the existing hosted website, not a separate offline AI engine. Updates to the website become available in the app without reinstalling it. AI responses and account features continue to depend on the existing CONCORD AI backend and provider configuration.
