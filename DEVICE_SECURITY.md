# VaultGuard Runtime Device Security Architecture

VaultGuard implements a defense-in-depth runtime integrity layer designed for enterprise FinTech, banking, and digital-wallet React Native applications.

## 1. Layered Guardrail Architecture

At boot, `App.tsx` wraps the entire navigation tree inside two sequential security gates:

```text
Provider (Redux Toolkit)
 └─ SafeAreaProvider
     └─ DeviceSecurityGate        ← Blocks rooted / jailbroken / hooked / debugged devices
         └─ ForceUpdateGate       ← Enforces minimum SemVer security release policy
             └─ RootNavigator     ← Splash → Onboarding → AuthStack → MainTabs
```

## 2. Runtime Threat Signals Evaluated

`DeviceSecurityService` (`src/Services/DeviceSecurityService.ts`) consumes an injectable `SecurityProbeAdapter` and evaluates 6 threat categories against curated OS registries in `src/utils/DeviceSecurityPaths.ts`:

| Signal Code | Severity | Risk Weight | Detection Mechanism |
| --- | --- | --- | --- |
| `ROOT_BINARY_DETECTED` | Critical | +55 | Android `su`, Magisk, Superuser binary indicator paths |
| `JAILBREAK_ARTIFACT_DETECTED` | Critical | +55 | iOS Cydia, Sileo, Zebra, MobileSubstrate, `sshd`, `/etc/apt` |
| `WRITABLE_SYSTEM_SANDBOX` | Critical | +50 | iOS canary write probe outside the app container (`/private/...`) |
| `HOOK_FRAMEWORK_DETECTED` | Critical | +60 | Frida server/agent, XposedBridge, CydiaSubstrate, Cycript |
| `DEBUGGER_ATTACHED` | High | +40 | Active debugger / ptrace attachment probe |
| `TEST_KEYS_BUILD` | High | +35 | Android OS `Build.TAGS` containing unsigned `test-keys` |
| `EMULATOR_DETECTED` | Medium | +30 | Simulator / AVD / virtualized hardware detection |
| `PROBE_EXECUTION_ERROR` | High | +45 | Fail-closed guardrail when native integrity probes throw |

## 3. Policy Configuration & Dev Bypass

All enforcement behavior is centrally configured in `src/utils/DeviceSecurityConfig.ts`:

- **`enforcementMode`**:
  - `'enforce'` (default): Blocks UI access via `DeviceSecurityGate` when any enabled rule triggers.
  - `'warn'`: Evaluates and surfaces posture telemetry in Redux (`state.security.lastResult`) without locking the UI.
  - `'disabled'`: Bypasses checks (intended strictly for isolated UI automation builds).
- **`allowDevBypass`**: When `true` and `probe.isDevMode()` (`__DEV__`) is active, emulator/debugger blocks are flagged with `bypassedInDev: true` so engineers can develop seamlessly on simulators while verifying real signal reporting.
- **`failClosedOnProbeError`**: Ensures unexpected native bridge exceptions never silently downgrade to a "safe" posture in production builds.
- **`cacheTtlMs`**: Prevents redundant bridge calls (default `30_000 ms`) while supporting explicit `evaluate({ forceRefresh: true })` re-scans.

## 4. URL & Deep-Link Hardening

- **External URL Allowlist (`src/utils/safeExternalUrl.ts`)**: Rejects `javascript:`, `file:`, `data:`, and plaintext `http:` schemes, embedded credential phishing (`https://trusted.com@evil.example`), ASCII control characters (`\r\n`), RFC1918/loopback private hosts, and domains outside `TRUSTED_EXTERNAL_DOMAINS`.
- **Deep-Link Sanitization (`src/utils/deepLinkService.ts`)**: Strictly validates `vaultguard://...` and `https://vaultguard.3adigital.dev/...` routes, enforcing safe ID regexes (`^[A-Za-z0-9._@-]{1,64}$`), bounded positive transfer amounts, and XSS-safe text stripping.
- **Receipt HTML Escaping (`src/Helpers/receiptPdf.ts`)**: All dynamic receipt fields pass through `escapeHtml()` before rendering printable HTML/PDF audit documents.

## 5. Production Native Hardening Roadmap

Because `DeviceSecurityService` decouples policy evaluation from native probes via `SecurityProbeAdapter`, production teams can plug in native Swift/Kotlin TurboModules without changing UI or Redux code:

1. **Android**: Google Play Integrity API token verification + SafetyNet/Keystore hardware attestation + native C/JNI `stat()` checks for `su`/Magisk/Frida.
2. **iOS**: Apple App Attest + `sysctl` `P_TRACED` debugger checks + `_dyld_image_count` loaded dylib inspection.
3. **Network**: Certificate / public-key TLS pinning (`TrustKit` / OkHttp `CertificatePinner`) paired with short-lived rotating JWTs stored in Keychain / EncryptedSharedPreferences.

## 6. Running the Security Test Suite

```bash
npm run test:security
```

This invokes `jest.security.config.js` in pure Node mode for sub-second CI feedback across `DeviceSecurityService`, `safeExternalUrl` + `deepLinkService`, and `versionUtils`.
