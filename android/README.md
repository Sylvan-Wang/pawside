# 爪边安卓 App（Google Play）

这个目录是一个 **Trusted Web Activity（TWA）** 安卓工程：App 打开后全屏显示 `https://paw-side.com/home`，用的是手机上的 Chrome 内核，没有地址栏。网站更新后 App 自动是新的，**不需要重新上架**。只有改图标、名字、包名、启动地址时才需要重新打包。

工程由 [Bubblewrap](https://github.com/GoogleChromeLabs/bubblewrap)（`@bubblewrap/core` 1.28.1）生成，配置在 `twa-manifest.json`。

| 项 | 值 |
|---|---|
| 包名 | `com.pawside.app`（上架后不能改） |
| 启动地址 | `https://paw-side.com/home` |
| 最低安卓版本 | Android 7.0（minSdk 24） |
| 图标 | `public/icons/`（由 `public/icon.svg` 渲染） |

## 怎么出包

推送 `android/` 的改动（或在 GitHub Actions 里手动运行 **Android build**）会编出：

- `pawside-unsigned.aab`：**未签名**，签名后上传 Google Play。
- `pawside-debug.apk`：调试签名，可以直接装到安卓手机上试（没有经过网站验证，顶部会多一条地址栏）。

产物在该次运行的 artifact 里，也挂在一个草稿 release（`android-build-<提交号>`）上。

## 签名

- 上传密钥 `pawside-upload.keystore` **不在仓库里**，放在项目文件 `android-signing/` 下，密码在同目录 `PASSWORD.txt`。请另外备份一份到自己电脑或网盘。
- Google Play 使用「Play 应用签名」：Google 保管真正的应用签名密钥，我们只用上传密钥给 .aab 签名。上传密钥丢了可以在 Play Console 申请重置，不会导致 App 无法更新。
- 给 .aab 签名（JDK 自带 jarsigner 即可）：

  ```bash
  jarsigner -keystore pawside-upload.keystore -storepass <密码> \
    -signedjar pawside-signed.aab pawside-unsigned.aab pawside
  ```

- 每次重新上传，`twa-manifest.json` 和 `app/build.gradle` 里的 `appVersionCode` / `versionCode` 要加 1。

## 网站验证（去掉地址栏）

`public/.well-known/assetlinks.json` 告诉安卓「这个 App 和 paw-side.com 是同一个主人」。验证通过，App 里才不显示地址栏。

文件里现在只有**上传密钥**的指纹。第一次把 .aab 传到 Play Console 后，到 **测试和发布 → 应用完整性 → 应用签名** 复制「应用签名密钥证书」的 SHA-256 指纹，加进 `sha256_cert_fingerprints` 数组，重新部署网站。不加的话，从 Play 商店装的 App 顶部会有一条地址栏。

`proxy.ts` 的 matcher 已经放行 `/.well-known/`，未登录时也能访问。
