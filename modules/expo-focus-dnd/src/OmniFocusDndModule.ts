import { NativeModule, requireNativeModule } from 'expo';

declare class OmniFocusDndModule extends NativeModule {
  isAvailableAsync(): Promise<boolean>;
  hasPolicyAccessAsync(): Promise<boolean>;
  requestPolicyAccessAsync(): Promise<boolean>;
  setFocusDndAsync(enabled: boolean): Promise<boolean>;
  schedulePersistentReminderAsync(id: string, title: string, body: string, atMillis: number, route: string, channelId: string, repeat: string): Promise<boolean>;
  cancelPersistentReminderAsync(id: string): Promise<boolean>;
  getBackgroundReliabilityStatusAsync(): Promise<{ available: boolean; exactAlarmAllowed: boolean; batteryOptimizationIgnored: boolean }>;
  openExactAlarmSettingsAsync(): Promise<boolean>;
  openBatteryOptimizationSettingsAsync(): Promise<boolean>;
}

// This call loads the native module object from the JSI.
export default requireNativeModule<OmniFocusDndModule>('OmniFocusDnd');
