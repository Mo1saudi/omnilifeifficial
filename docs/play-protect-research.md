# Play Protect: research note

- Google states that internet-sideloaded apps which declare sensitive permissions such as `READ_SMS`, `RECEIVE_SMS`, notification listener, or accessibility can be automatically blocked in select markets because the combination is considered high risk. The developer guidance recommends using the minimum necessary permissions and an appeal only after confirming policy alignment. Source: https://developers.google.com/android/play-protect/warning-dev-guidance
- For an app that is merely unknown, Play Protect may request a security scan; Google states that appeals do not remove that unknown-app prompt. Source: https://developers.google.com/android/play-protect/warning-dev-guidance
- Google Play internal testing can distribute a release to up to 100 invited testers through Google Play, providing a trusted distribution route instead of a browser/file-manager sideload. Source: https://support.google.com/googleplay/android-developer/answer/9845334?hl=en
