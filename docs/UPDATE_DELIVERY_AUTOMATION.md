# OMNI LIFE automatic update delivery

## What this automation does

When a compatible JavaScript, TypeScript, styling, or bundled-asset change is merged to the `main` branch of the connected GitHub repository, the production workflow publishes an EAS Update to the `production` channel. Installed production APKs show OMNI LIFE's in-app update prompt the next time they open.

Pull requests targeting `main` publish an isolated update to the `preview` channel. Testers need a preview APK built from the `preview` EAS profile to receive those updates.

## One-time external setup

1. Mirror this repository to a GitHub repository and make `main` its protected release branch.
2. In Expo, create an access token at **Account settings → Access tokens**.
3. In the GitHub repository, open **Settings → Secrets and variables → Actions** and create a repository secret named `EXPO_TOKEN`. Paste the Expo access token as its value.
4. Enable GitHub Actions for the repository.
5. Create and distribute one fresh production APK built with the `production` profile. This APK contains the `production` channel identity required for future in-app updates.
6. Create one optional preview APK with the `preview` profile for your testers.

## Changes that still require an APK

The production workflow deliberately skips EAS Update if the commit changes Android-native configuration or dependencies. This includes `app.config.ts`, `eas.json`, `package.json`, the lockfile, native modules, native plugins, or native Android/iOS directories. Build and distribute a new production APK after those changes.

## Rollback

Use the EAS dashboard or run `eas update:republish --branch production` and select the last known-good update. Reopening OMNI LIFE downloads the restored compatible update.
