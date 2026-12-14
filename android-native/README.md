# CONCORD AI — Native Android

This is a native Android app (Kotlin + Android SDK Views), not a WebView wrapper.

## Features
- In-app DIMA ONE sign-in and registration.
- CONCORD AI chat connected to the existing Cloudflare AI API.
- Attach PNG, JPEG and WebP images for AI analysis.
- Display attached images and supported HTTPS images returned in assistant Markdown.
- Export an individual answer or the chat transcript as a PDF using Android's document picker.
- Native app icon and launch splash background.

DIMA means **De Immaculate Model Academy**.

## Build
Requires JDK 17, Gradle 8.9 and Android SDK platform 35.

```bash
gradle :app:assembleDebug
```

The GitHub Actions workflow `.github/workflows/concord-android.yml` builds the debug APK and uploads it as the artifact `CONCORD-AI-native-android`.


The native app build is validated through the repository's Android GitHub Actions workflow.
