import { Capacitor } from '@capacitor/core';
import {
  AdMob,
  RewardAdPluginEvents,
  type AdMobRewardItem,
  type RewardAdOptions,
} from '@capacitor-community/admob';

// Google official Android test Rewarded Video Ad Unit ID.
// Replace VITE_ADMOB_REWARDED_ID in .env.production with your real AdMob Ad Unit ID to earn live revenue.
const DEFAULT_TEST_REWARDED_ID = 'ca-app-pub-3940256099942544/5224354917';
const REWARDED_AD_ID =
  (import.meta.env.VITE_ADMOB_REWARDED_ID as string | undefined)?.trim() ||
  DEFAULT_TEST_REWARDED_ID;
const IS_TESTING_AD = REWARDED_AD_ID === DEFAULT_TEST_REWARDED_ID;

let admobInitialized = false;

export async function initAdService(): Promise<void> {
  if (!Capacitor.isNativePlatform() || admobInitialized) return;
  try {
    await AdMob.initialize({
      initializeForTesting: IS_TESTING_AD,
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

    let earned = false;
    const rewardListener = await AdMob.addListener(
      RewardAdPluginEvents.Rewarded,
      (_reward: AdMobRewardItem) => {
        earned = true;
      },
    );

    try {
      const options: RewardAdOptions = {
        adId: REWARDED_AD_ID,
        isTesting: IS_TESTING_AD,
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
