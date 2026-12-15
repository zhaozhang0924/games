import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'chaoyuanai.com',
  appName: 'SquishMe',
  webDir: 'dist',
  android: {
    backgroundColor: '#dceeff',
    allowMixedContent: false,
  },
};

export default config;
