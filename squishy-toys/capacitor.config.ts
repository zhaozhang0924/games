import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'cn.zhaozhang0924.squishytoys',
  appName: 'SquishMe',
  webDir: 'dist',
  android: {
    backgroundColor: '#dceeff',
    allowMixedContent: false,
  },
};

export default config;
