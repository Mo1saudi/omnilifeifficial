export function shouldCheckForInAppUpdate(platform: string, updatesEnabled: boolean) {
  return platform !== "web" && updatesEnabled;
}
