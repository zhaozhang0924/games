import { Capacitor } from '@capacitor/core';
import {
  AdMob,
  RewardAdPluginEvents,
  type AdMobRewardItem,
  type RewardAdOptions,
} from '@capacitor-community/admob';

// Google official test Rewarded Video Ad Unit IDs (Android & iOS).
// Set VITE_ADMOB_REWARDED_ID (Android) & VITE_ADMOB_IOS_REWARDED_ID (iOS) in .env.production for live revenue.
const ANDROID_TEST_REWARDED_ID = 'ca-app-pub-3940256099942544/5224354917';
const IOS_TEST_REWARDED_ID = 'ca-app-pub-3940256099942544/1712485313';

function getRewardedAdConfig(): { adId: string; isTesting: boolean } {
  const platform = Capacitor.getPlatform();
  if (platform === 'ios') {
    const customIos = (import.meta.env.VITE_ADMOB_IOS_REWARDED_ID as string | undefined)?.trim();
    const adId = customIos || IOS_TEST_REWARDED_ID;
    return { adId, isTesting: adId === IOS_TEST_REWARDED_ID };
  }
  const customAndroid = (import.meta.env.VITE_ADMOB_REWARDED_ID as string | undefined)?.trim();
  const adId = customAndroid || ANDROID_TEST_REWARDED_ID;
  return { adId, isTesting: adId === ANDROID_TEST_REWARDED_ID };
}

let admobInitialized = false;
let preferNonPersonalizedAds = false;

/**
 * Initializes native AdMob SDK.
 * On iOS 14+, requests Apple's official App Tracking Transparency (ATT) permission first
 * so ad serving complies with Apple App Store Review Guidelines & SKAdNetwork.
 */
export async function initAdService(): Promise<void> {
  if (!Capacitor.isNativePlatform() || admobInitialized) return;
  const { isTesting } = getRewardedAdConfig();

  try {
    if (Capacitor.getPlatform() === 'ios') {
      try {
        const statusInfo = await AdMob.trackingAuthorizationStatus();
        if (statusInfo.status === 'notDetermined') {
          await AdMob.requestTrackingAuthorization();
        }
        const afterInfo = await AdMob.trackingAuthorizationStatus();
        preferNonPersonalizedAds = afterInfo.status !== 'authorized';
      } catch (attErr) {
        console.warn('[AdMob] iOS ATT request skipped:', attErr);
      }
    }

    await AdMob.initialize({
      initializeForTesting: isTesting,
    });
    admobInitialized = true;
  } catch (err) {
    console.warn('[AdMob] init failed, will fallback to simulated web ad:', err);
  }
}

export function isNativeAdMobAvailable(): boolean {
  return Capacitor.isNativePlatform();
}

export async function showNativeRewardedAd(): Promise<{
  rewarded: boolean;
  fallbackToSimulated?: boolean;
  error?: string;
}> {
  if (!Capacitor.isNativePlatform()) {
    return { rewarded: false, fallbackToSimulated: true };
  }

  try {
    if (!admobInitialized) {
      await initAdService();
    }

    const { adId, isTesting } = getRewardedAdConfig();
    let earned = false;
    const rewardListener = await AdMob.addListener(
      RewardAdPluginEvents.Rewarded,
      (_reward: AdMobRewardItem) => {
        earned = true;
      },
    );

    try {
      const options: RewardAdOptions = {
        adId,
        isTesting,
        npa: preferNonPersonalizedAds,
      };
      await AdMob.prepareRewardVideoAd(options);
      await AdMob.showRewardVideoAd();
      return { rewarded: earned };
    } finally {
      await rewardListener.remove();
    }
  } catch (err) {
    console.warn('[AdMob] native rewarded ad failed, falling back to simulated ad:', err);
    return {
      rewarded: false,
      fallbackToSimulated: true,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}
