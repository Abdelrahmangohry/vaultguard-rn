# VaultGuard

![VaultGuard Mobile App Preview](./assets/vaultguard-showcase.svg)

A React Native CLI digital wallet and personal finance mobile app built with **TypeScript**, **Redux Toolkit**, and pure **`StyleSheet`**.

VaultGuard focuses on the real production requirements of mobile fintech apps: runtime device integrity checks, mandatory version enforcement, deep-link and external URL validation, bilingual Arabic (RTL) / English (LTR) support, and exportable transaction receipts.

---

## What the App Does

### Core User Flows (11 Screens)
- **Splash & Onboarding (`SplashScreen`, `OnboardingScreen`)**: Branded launch sequence with feature walkthrough and persisted onboarding state.
- **Authentication (`LoginScreen`, `OTPInput`, `PinPad`)**: Email + 6-digit PIN login (`246810` for local testing), OTP verification input, and biometric unlock option.
- **Wallet Dashboard (`HomeScreen`)**: Total balance overview, quick actions (Transfer, Cards, Analytics, Notifications), virtual card preview, and recent transactions with one-tap receipt export.
- **Instant Transfers (`TransfersScreen`, `PaymentSheet`)**: Send money to saved beneficiaries or custom recipients with live fee calculation, overdraft protection, confirmation bottom sheet, and instant Redux balance updates.
- **Card Management (`CardsScreen`, `VirtualCard`)**: Manage multiple virtual cards—freeze/unfreeze cards, adjust monthly spending limits, and toggle contactless/online payments.
- **Spending Analytics (`AnalyticsScreen`)**: 6-month cashflow trend, income vs. expenses summary, and categorized budget progress bars.
- **Notifications, Profile & Settings (`NotificationScreen`, `ProfileScreen`, `SettingsScreen`)**: Unread notification management, live **Dark / Light Mode** switching, live **Arabic (RTL) / English (LTR)** switching, and manual device security re-scan.
- **Transaction Receipts (`receiptPdf.ts`, `ReceiptDownloadService.ts`)**: Generates printable, XSS-escaped bilingual HTML/PDF transaction receipts with a deterministic audit fingerprint.

### Production Hardening & App Infrastructure
- **Device Security Gate (`DeviceSecurityService`, `DeviceSecurityGate`)**: Evaluates Android root indicators, iOS jailbreak paths & writable sandbox checks, instrumentation hook artifacts, debugger attachment, and emulator policy with a fail-closed approach and configurable dev bypass. Full details in [`DEVICE_SECURITY.md`](./DEVICE_SECURITY.md).
- **Force Update Gate (`ForceUpdateService`, `ForceUpdateGate`, `versionUtils.ts`)**: SemVer 2.0.0 version comparison (including prerelease tags) that routes outdated builds to `ForceUpdateScreen`.
- **Deep Linking & Safe External URLs (`deepLinkService.ts`, `safeExternalUrl.ts`)**: Validates schemes and hosts to block `javascript:`, `file:`, `data:`, credential-spoofing URLs, and path traversal, while routing `vaultguard://transfer?...` and `vaultguard://receipt/TX-123`.
- **Connectivity Handling (`CheckConnectionDialog`)**: Offline banner and recovery flow when network connectivity drops.

---

## Architecture Overview

```mermaid
flowchart TD
  App["App.tsx (Redux Provider + SafeAreaProvider)"]
  App --> DSG["DeviceSecurityGate"]
  DSG -->|Blocked| BlockedUI["Security Warning + Recheck"]
  DSG -->|Allowed| FUG["ForceUpdateGate"]
  FUG -->|Update Required| FUS["ForceUpdateScreen"]
  FUG -->|Up To Date| Nav["RootNavigator (Deep Links)"]
  Nav --> Splash["Splash & Onboarding"]
  Nav --> Auth["AuthStack (Login / PIN / OTP)"]
  Nav --> Tabs["BottomTabNavigator"]
  Tabs --> Home["Home & Receipts"]
  Tabs --> Transfers["Transfers & PaymentSheet"]
  Tabs --> Cards["Cards & Limits"]
  Tabs --> Analytics["Analytics"]
  Tabs --> Settings["Settings (Theme / RTL / Security)"]
```

---

## Folder Structure

```text
vaultguard-rn/
├── App.tsx
├── index.js
├── DEVICE_SECURITY.md          # Security checks, risk weights & hardening notes
├── jest.config.js              # Full Jest config
├── jest.security.config.js     # Fast Node runner for security & utility tests
├── __tests__/
│   ├── DeviceSecurityService.test.ts
│   ├── versionUtils.test.ts
│   ├── safeExternalUrl.test.ts
│   └── walletSlice.test.ts
└── src/
    ├── assets/locales/         # EN (LTR) & AR (RTL) translations
    ├── theme/                  # Dark & Light StyleSheet tokens
    ├── utils/                  # Constants, security config/paths, SemVer, URL safety, deep links, i18n, scale
    ├── Helpers/                # Currency/date formatters & HTML/PDF receipt builder
    ├── types/                  # TypeScript domain interfaces
    ├── Redux/                  # Store, typed hooks & 5 RTK slices (auth, wallet, security, settings, notifications)
    ├── Services/               # Security, ForceUpdate, API, Navigation, Push & Receipt services
    ├── Components/             # 14 reusable pure-StyleSheet UI components
    ├── navigations/            # RootNavigator, BottomTabNavigator, AuthStack
    └── Screens/                # 11 application screens
```

---

## Running Locally

```bash
# 1. Install dependencies
npm install

# 2. Type-check
npm run typecheck

# 3. Run security, SemVer & URL validation unit tests
npm run test:security

# 4. Run full Jest suite
npm test

# 5. Start Metro and launch on Android / iOS
npm run start
npm run android   # or npm run ios
```

**Local test login:** Email `abdelrahman@3adigital.dev` (or any valid email) + PIN `246810`, or use **Unlock with Biometrics**.

---

## Author

**Abdelrahman Abdelhakim**
- GitHub: [github.com/Abdelrahmangohry](https://github.com/Abdelrahmangohry)
- LinkedIn: [linkedin.com/in/abdelrahman-abdelhakim-87141852](https://www.linkedin.com/in/abdelrahman-abdelhakim-87141852)
- UI Showcase: [abdelrahmangohry.github.io/3a-digital](https://abdelrahmangohry.github.io/3a-digital/)

MIT License © 2026 Abdelrahman Abdelhakim
