# DASSL Church Flutter app

The Flutter app displays the DASSL website in a WebView. HTTPS navigation within
`dasslweb.vercel.app` stays in the app; other HTTP(S) links open externally.
Loading failures show a retry action.

## Set up and build for iOS

Install Flutter and Xcode on a Mac, then run these commands from this directory:

```sh
flutter create --platforms=ios --org org.dasslchurch --project-name dassl_church .
flutter pub get
flutter build ios --no-codesign
```

Copy `Assets.xcassets/AppIcon.appiconset` into
`ios/Runner/Assets.xcassets/`, then set the Runner bundle identifier to
`org.dasslchurch.ios` and the iOS deployment target to 16 or later in Xcode.
Building, signing, and distributing an iOS app require macOS and Xcode.
