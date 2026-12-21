# SquishMe — App Store Connect Product Page Info (v1.0, English)

Ready to copy and paste directly into App Store Connect.

---

## 1. App Information & Version Metadata

- **App Name** (max 30 chars):
  `SquishMe: 3D Plush & Squishy`
- **Subtitle** (max 30 chars):
  `37 City Plushies & Stress Toy`
- **Promotional Text** (max 170 chars):
  `Squish 56 ultra-soft 3D plush & mochi toys! Featuring 37 iconic city mascots, 24-layer silky plush fur, real-time soft-body physics, city rankings, and scenic maps.`
- **Keywords** (max 100 chars):
  `squishy,plush,stress relief,fidget,3d toy,mochi,relax,asmr,cute,kawaii,pinch,soft,fluffy,casual,pop`
- **Category**:
  - Primary: `Games` → Subcategories: `Casual`, `Simulation` (or `Entertainment`)
- **Age Rating**: `4+`
- **Copyright**: `© 2026 zhaozhang0924`
- **Version**: `1.0`

---

## 2. App Description

```text
Meet SquishMe — your pocket-sized 3D plush & squishy stress-relief playground!
Whether you are taking a quick break, commuting, or winding down before bed, press, stretch, and bounce 56 irresistibly cute 3D toys with ultra-satisfying soft-body physics.

[37 ICONIC CITY PLUSH MASCOTS]
Collect and cheer for 37 charming city mascots wearing stitched city tees—from Wuhan's fluffy Garlic Bird, Beijing's Palace Cat, and Chengdu's Huahua Panda to Xi'an's Plush Bun, Hong Kong's Pineapple Bun, Macau's Egg Tart, Taiwan's Boba Buddy, and Lhasa's Highland Yak! Every squish triggers cheerful speech bubbles and climbs your hometown up the City Leaderboard.

[19 CLASSIC TOY PLAZA FAVORITES]
Switch anytime to the Toy Plaza to squish Snoopy, Larva Duo, Cream Tabby, Berry Bunny, Yolk Duck, Mint Dragon, Taro Octopus, and more adorable companions.

[24-LAYER SILKY PLUSH × 3 TACTILE PHYSICS MODES]
• Real-time 3D soft-body lattice deformation: press, drag to stretch, pinch with two fingers for a double squeeze, or swipe empty space to rotate 360°.
• Three feel presets: Slow Rise, Soft, and Bouncy—paired with gentle tactile sound effects and sparkle bursts.
• Toggle seamlessly between Fluffy Plush 24-shell fur and glossy Soft Silicone finishes.

[SCENIC BACKDROPS & INTERACTIVE 37-CITY MAP]
Every city mascot stands in front of a custom illustrated landmark panorama with drifting sakura petals, snow, lanterns, or ocean waves. Open the interactive 37-City Travel Map to explore 115 curated scenic photo spots and golden-hour tips.

[LEADERBOARDS & SIGN IN WITH APPLE]
Sign in effortlessly with Sign in with Apple to sync your profile, compete across Cities, Toys, and Top Fans leaderboards, and enjoy 100 free squishes every day—with optional rewarded videos to unlock +50 extra squishes anytime.

Pick your favorite plush buddy and squish your stress away!
```

---

## 3. Required URLs (Live on GitHub Pages)

- **Privacy Policy URL**:
  `https://zhaozhang0924.github.io/games/squishy-toys/privacy.html`
- **Support URL**:
  `https://zhaozhang0924.github.io/games/squishy-toys/support.html`
- **Marketing URL** (optional):
  `https://zhaozhang0924.github.io/games/squishy-toys/`

---

## 4. App Privacy Checklist

1. Select **"Yes, we collect data from this app"**
2. Declare:
   - **Identifiers → User ID**: Purpose = **App Functionality**, Linked to User = **Yes**, Tracking = **No**
   - **Usage Data → Advertising Data**: Purpose = **Third-Party Advertising**, Tracking = **Yes** (governed by Apple ATT prompt on iOS 14+)

> **Note (`PrivacyInfo.xcprivacy` vs. App Store Connect):** App Store Connect labels cover the combined app + SDKs. In `ios/App/App/PrivacyInfo.xcprivacy`, `NSPrivacyTracking` intentionally remains `false` with an empty `NSPrivacyTrackingDomains` array to avoid App Store Connect error `ITMS-91064` (empty domains with `true`) and prevent iOS from blocking shared Google AdMob endpoints for non-personalized ads when ATT is denied (`npa: true`). Google Mobile Ads SDK bundles its own `PrivacyInfo.xcprivacy`, which Xcode merges on archive; run **Generate Privacy Report** in Xcode Organizer before submitting to confirm all merged SDK disclosures.

---

## 5. App Review Notes

```text
Thank you for reviewing SquishMe!
1. Guest Play: All 56 3D toys, feel modes, Fluffy Plush toggle, and the 37-city scenic map can be played immediately without signing in.
2. Sign in with Apple & Account Deletion: Tap "Sign In" in the top-right corner to test Sign in with Apple (AuthenticationServices). Once signed in, tap the profile pill in the top-right corner and tap "Delete Account" to permanently erase the account and local profile data.
3. Rewarded Video Ads & ATT: Users receive 100 free squishes daily. Optional rewarded video ads (+50 squishes) only trigger when the user taps the bolt counter or chooses to watch an ad after reaching the daily limit. On iOS 14+, the system ATT prompt is shown cleanly before personalized ads, and declining tracking preserves full app functionality with non-personalized ads.
```

---

## 6. Creative Assets (`squishy-toys/appstore-assets/`)

- `app-icon-1024.png` — `1024 × 1024` RGB PNG (3D Pikachu Cheek-Pinch App Icon)
- `screenshot-01-6.7in.png` ~ `screenshot-04-6.7in.png` — `1290 × 2796` RGB PNG (iPhone 6.7" / 6.9")
- `screenshot-01-ipad.png` ~ `screenshot-04-ipad.png` — `2048 × 2732` RGB PNG (iPad 12.9" / 13")
