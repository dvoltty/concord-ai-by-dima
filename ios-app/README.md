# CONCORD AI for iOS

Native SwiftUI + WKWebView wrapper for https://dvoltty.github.io/concord-ai-by-dima/.

## App details
- Display name: CONCORD AI
- Bundle ID: `com.dima.concordai`
- Minimum iOS: 15.0
- iPhone and iPad support
- Website cookies/storage and JavaScript enabled by WKWebView defaults
- Back, reload, external HTTPS/mail/telephone links, and basic file-picker support on iOS 18+

## Build locally
1. Install Xcode and XcodeGen (`brew install xcodegen`).
2. From this directory run `xcodegen generate`.
3. Open `CONCORDAI.xcodeproj` in Xcode.
4. In Signing & Capabilities, select your Apple Developer team and confirm the bundle ID `com.dima.concordai`.
5. Select an iPhone/iPad destination and build.

## TestFlight / App Store
An Apple Developer Program membership is required. In Xcode, configure signing with your own team, create the App Store Connect app record for bundle ID `com.dima.concordai`, then Archive > Distribute App > App Store Connect > Upload. Complete screenshots, privacy details, age rating, support URL and review information in App Store Connect before submitting.

Do not commit certificates, provisioning profiles, API private keys, passwords, or signing secrets to this repository. This source project is unsigned until configured with your Apple team.

## Important
The iOS WebKit file-input delegate is implemented for iOS 18+. On iOS 15–17 the website itself works, but some HTML file-upload controls may not open a native picker. Verify sign-in, chat, and attachment flows on physical devices before submitting.
