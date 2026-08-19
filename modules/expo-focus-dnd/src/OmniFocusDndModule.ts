import { NativeModule, requireNativeModule } from 'expo';

declare class OmniFocusDndModule extends NativeModule {
  isAvailableAsync(): Promise<boolean>;
  hasPolicyAccessAsync(): Promise<boolean>;
  requestPolicyAccessAsync(): Promise<boolean>;
  setFocusDndAsync(enabled: boolean): Promise<boolean>;
}

// This call loads the native module object from the JSI.
export default requireNativeModule<OmniFocusDndModule>('OmniFocusDnd');
