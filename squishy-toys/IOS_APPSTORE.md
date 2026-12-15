# 「想你捏」iOS App Store 上架指南（v1.0）

本项目已完成 Capacitor iOS 工程化、**Sign in with Apple 苹果官方登录**、**账号注销（指南 5.1.1(v)）**、**Apple ATT 跟踪授权 + SKAdNetwork + iOS 激励视频广告**、**隐私清单（PrivacyInfo.xcprivacy）** 以及 **1024×1024 捏脸图标** 配置。

## 1. 关于「苹果官方登录」与「苹果官方广告」
- **苹果官方登录（Sign in with Apple）**：已通过 `@capacitor-community/apple-sign-in` 原生接入 iOS `AuthenticationServices`（Face ID / Touch ID / Apple ID），并配置了 `ios/App/App/App.entitlements` 的 `com.apple.developer.applesignin` 权限，同时在个人中心内置了苹果审核强制要求的「注销账号」功能。
- **苹果端广告说明**：苹果已于 2016 年停止自有应用内广告网络 iAd（目前官方 Apple Search Ads 仅用于 App Store 搜索买量推广，不提供应用内激励视频广告位）。iOS 应用内激励视频广告的标准官方合规方案是 **Apple ATT (`AppTrackingTransparency`) + SKAdNetwork + Google AdMob iOS SDK**。本项目已完成完整合规接入：
  - `ios/App/App/Info.plist` 已配置 `NSUserTrackingUsageDescription`、`SKAdNetworkItems`、`GADApplicationIdentifier` 与 `ITSAppUsesNonExemptEncryption=false`。
  - `src/services/ads.ts` 在 iOS 14+ 上启动时自动弹出苹果系统 ATT 授权框，用户拒绝跟踪时自动切换为非个性化广告（`npa: true`）。

## 2. 上线 App Store 前的 4 个配置步骤
1. **Apple Developer 后台（developer.apple.com）**
   - 注册 App ID：`cn.zhaozhang0924.squishytoys`
   - 勾选开启 **Sign in with Apple** 能力
   - 创建 **Apple Distribution** 证书（导出 `.p12`）与 **App Store Connect** 描述文件（`.mobileprovision`）
2. **替换为你的 AdMob 正式 iOS 广告 ID**（当前默认为 Google 官方测试 ID）
   - 在 AdMob 后台创建 iOS 应用与「激励视频」广告单元，获取：
     - iOS App ID：`ca-app-pub-xxxxxxxxxxxxxxxx~yyyyyyyyyy`
     - iOS Rewarded Ad Unit ID：`ca-app-pub-xxxxxxxxxxxxxxxx/zzzzzzzzzz`
3. **在 GitHub 仓库 Settings → Secrets and variables → Actions 中添加 Secrets**
   - `APPLE_CERT_BASE64`：`.p12` 文件的 Base64 编码（`base64 -i cert.p12 | pbcopy`）
   - `APPLE_CERT_PASSWORD`：`.p12` 证书密码
   - `APPLE_PROVISIONING_PROFILE_BASE64`：`.mobileprovision` 文件的 Base64 编码
   - `APPLE_TEAM_ID`：10 位 Apple Developer Team ID
   - `IOS_ADMOB_APP_ID`（可选）：正式 iOS AdMob App ID
   - `VITE_ADMOB_IOS_REWARDED_ID`（可选）：正式 iOS 激励视频广告单元 ID
4. **自动产出正式 App Store `.ipa` 并上传**
   - 配置好 Secrets 后，推送代码或在 GitHub Actions 手动触发 **Build Squishy Toys iOS IPA**，即可自动产出已签名的 `squishy-toys-ios-appstore.ipa`。
   - 使用 Mac 上的 **Apple Transporter**（或 `xcrun altool`）将 `.ipa` 上传至 App Store Connect 提交审核；也可在 Mac 本地直接打开 `squishy-toys/ios/App/App.xcworkspace` 点击 **Product → Archive → Distribute App** 一键上传。
