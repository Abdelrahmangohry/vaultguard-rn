export type SecurityEnforcementMode = 'enforce' | 'warn' | 'disabled';

export interface SecurityPolicyConfig {
  /** Enforcement mode for the runtime gate. */
  enforcementMode: SecurityEnforcementMode;
  /** Block access when Android root or iOS jailbreak indicators are found. */
  blockOnRootOrJailbreak: boolean;
  /** Block access when dynamic instrumentation / hooking frameworks are detected. */
  blockOnHooks: boolean;
  /** Block access when an active debugger is attached. */
  blockOnDebugger: boolean;
  /** Block access on emulators / simulators (usually true in release, bypassed in dev). */
  blockOnEmulator: boolean;
  /** Block access on unsigned Android test-keys builds. */
  blockOnTestKeys: boolean;
  /** Allow bypassing blocking posture when running in __DEV__ mode. */
  allowDevBypass: boolean;
  /** If native probe execution throws unexpectedly, fail closed in production. */
  failClosedOnProbeError: boolean;
  /** Minimum milliseconds before re-evaluating cached posture unless forced. */
  cacheTtlMs: number;
}

export const DEFAULT_SECURITY_POLICY: Readonly<SecurityPolicyConfig> = Object.freeze({
  enforcementMode: 'enforce',
  blockOnRootOrJailbreak: true,
  blockOnHooks: true,
  blockOnDebugger: true,
  blockOnEmulator: true,
  blockOnTestKeys: true,
  allowDevBypass: true,
  failClosedOnProbeError: true,
  cacheTtlMs: 30_000,
});

export function createSecurityPolicy(
  overrides: Partial<SecurityPolicyConfig> = {},
): SecurityPolicyConfig {
  return {
    ...DEFAULT_SECURITY_POLICY,
    ...overrides,
  };
}
