import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.example.ctcordova',
  appName: 'ct-cordova',
  webDir: 'dist',
  cordova: {
    preferences: {
      CLEVERTAP_ACCOUNT_ID: '886-85W-7Z7Z',
      CLEVERTAP_TOKEN: '05b-6bb',
      CLEVERTAP_REGION: 'eu1'
    }
  }
};

export default config;