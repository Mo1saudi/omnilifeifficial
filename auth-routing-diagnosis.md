# Android Admin Login Routing Diagnosis

The released Android APK must reach the published OMNI LIFE API because native apps do not have a browser hostname from which to derive a development server address. The published API endpoint responded successfully to a public health-equivalent tRPC request during diagnosis.

The app now uses the published OMNI LIFE API as a non-secret fallback for Android and iOS when `EXPO_PUBLIC_API_BASE_URL` was not included in an EAS build. Explicit build-time API URLs still take precedence, and browser previews continue to derive the local API hostname. No account password, API key, or server credential is stored in this document.

