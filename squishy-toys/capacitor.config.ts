import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'cn.zhaozhang0924.squishytoys',
  appName: '捏捏乐',
  webDir: 'dist',
  android: {
    backgroundColor: '#ffdbdf',
    allowMixedContent: false,
  },
};

export default config;
