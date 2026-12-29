import {
  DEFAULT_SECURITY_POLICY,
  createSecurityPolicy,
  type SecurityPolicyConfig,
} from '../utils/DeviceSecurityConfig';
import {
  HOOK_FRAMEWORK_INDICATORS,
  IOS_WRITABLE_SANDBOX_CANARY_PATH,
  getRootPathsForPlatform,
} from '../utils/DeviceSecurityPaths';

export type SecuritySignalCode =
  | 'ROOT_BINARY_DETECTED'
  | 'JAILBREAK_ARTIFACT_DETECTED'
  | 'WRITABLE_SYSTEM_SANDBOX'
  | 'HOOK_FRAMEWORK_DETECTED'
  | 'DEBUGGER_ATTACHED'
  | 'EMULATOR_DETECTED'
  | 'TEST_KEYS_BUILD'
  | 'PROBE_EXECUTION_ERROR';

export type SecurityRiskLevel = 'low' | 'medium' | 'high' | 'critical';

export interface SecuritySignal {
  code: SecuritySignalCode;
  severity: SecurityRiskLevel;
  detail: string;
}

export interface SecurityEvaluationResult {
  isCompromised: boolean;
  shouldBlockAccess: boolean;
  bypassedInDev: boolean;
  riskLevel: SecurityRiskLevel;
  riskScore: number;
  signals: SecuritySignal[];
  evaluatedAt: string;
  platform: 'android' | 'ios' | 'other';
}

export interface SecurityProbeAdapter {
  getPlatform(): 'android' | 'ios' | 'other';
  isDevMode(): boolean;
  pathExists(path: string): Promise<boolean>;
  canWriteSystemPath(path: string): Promise<boolean>;
  isEmulator(): Promise<boolean>;
  isDebuggerAttached(): Promise<boolean>;
  getBuildTags(): Promise<string | null>;
}

/**
 * Default safe runtime probe adapter.
 * In production React Native builds, bind native checks (e.g. react-native-device-info,
 * custom JSI/TurboModule IntegrityBridge, Play Integrity, or App Attest) through this interface.
 */
export function createDefaultSecurityProbeAdapter(): SecurityProbeAdapter {
  const nodeEnv = (globalThis as { process?: { env?: { NODE_ENV?: string } } }).process?.env?.NODE_ENV;
  const isDev = typeof __DEV__ !== 'undefined' ? Boolean(__DEV__) : nodeEnv !== 'production';

  const detectPlatform = (): 'android' | 'ios' | 'other' => {
    try {
      // Dynamic require keeps this module runnable in pure-Node Jest security suites.
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const rn = require('react-native') as { Platform?: { OS?: string } };
      const os = rn?.Platform?.OS;
      if (os === 'android' || os === 'ios') {
        return os;
      }
    } catch {
      // Running in pure Node test runner
    }
    return 'other';
  };

  return {
    getPlatform: detectPlatform,
    isDevMode: () => isDev,
    pathExists: async () => false,
    canWriteSystemPath: async () => false,
    isEmulator: async () => {
      try {
        // eslint-disable-next-line @typescript-eslint/no-var-requires
        const DeviceInfo = require('react-native-device-info') as {
          isEmulator?: () => Promise<boolean>;
        };
        if (typeof DeviceInfo?.isEmulator === 'function') {
          return await DeviceInfo.isEmulator();
        }
      } catch {
        // Safe fallback when native module is unavailable
      }
      return false;
    },
    isDebuggerAttached: async () => false,
    getBuildTags: async () => null,
  };
}

const SIGNAL_WEIGHTS: Record<SecuritySignalCode, number> = {
  ROOT_BINARY_DETECTED: 55,
  JAILBREAK_ARTIFACT_DETECTED: 55,
  WRITABLE_SYSTEM_SANDBOX: 50,
  HOOK_FRAMEWORK_DETECTED: 60,
  DEBUGGER_ATTACHED: 40,
  EMULATOR_DETECTED: 30,
  TEST_KEYS_BUILD: 35,
  PROBE_EXECUTION_ERROR: 45,
};

function computeRiskLevel(score: number): SecurityRiskLevel {
  if (score >= 55) {
    return 'critical';
  }
  if (score >= 35) {
    return 'high';
  }
  if (score >= 15) {
    return 'medium';
  }
  return 'low';
}

export class DeviceSecurityService {
  private readonly probe: SecurityProbeAdapter;
  private readonly policy: SecurityPolicyConfig;
  private cachedResult: SecurityEvaluationResult | null = null;
  private cachedAtMs = 0;

  constructor(
    probe: SecurityProbeAdapter = createDefaultSecurityProbeAdapter(),
    policyOverrides: Partial<SecurityPolicyConfig> = DEFAULT_SECURITY_POLICY,
  ) {
    this.probe = probe;
    this.policy = createSecurityPolicy(policyOverrides);
  }

  public clearCache(): void {
    this.cachedResult = null;
    this.cachedAtMs = 0;
  }

  public async evaluate(options: { forceRefresh?: boolean } = {}): Promise<SecurityEvaluationResult> {
    const now = Date.now();
    if (
      !options.forceRefresh &&
      this.cachedResult &&
      now - this.cachedAtMs < this.policy.cacheTtlMs
    ) {
      return this.cachedResult;
    }

    const platform = this.probe.getPlatform();
    const isDev = this.probe.isDevMode();
    const signals: SecuritySignal[] = [];

    if (this.policy.enforcementMode === 'disabled') {
      const disabledResult: SecurityEvaluationResult = {
        isCompromised: false,
        shouldBlockAccess: false,
        bypassedInDev: false,
        riskLevel: 'low',
        riskScore: 0,
        signals: [],
        evaluatedAt: new Date(now).toISOString(),
        platform,
      };
      this.cachedResult = disabledResult;
      this.cachedAtMs = now;
      return disabledResult;
    }

    let blockingTriggered = false;

    try {
      // 1. Root / Jailbreak binary indicator checks
      const rootPaths = getRootPathsForPlatform(platform);
      for (const indicatorPath of rootPaths) {
        if (await this.probe.pathExists(indicatorPath)) {
          const code: SecuritySignalCode =
            platform === 'ios' ? 'JAILBREAK_ARTIFACT_DETECTED' : 'ROOT_BINARY_DETECTED';
          signals.push({
            code,
            severity: 'critical',
            detail: `Detected privileged OS artifact: ${indicatorPath}`,
          });
          if (this.policy.blockOnRootOrJailbreak) {
            blockingTriggered = true;
          }
          break;
        }
      }

      // 2. iOS sandbox escape / writable system partition probe
      if (platform === 'ios') {
        const writable = await this.probe.canWriteSystemPath(IOS_WRITABLE_SANDBOX_CANARY_PATH);
        if (writable) {
          signals.push({
            code: 'WRITABLE_SYSTEM_SANDBOX',
            severity: 'critical',
            detail: 'Application sandbox permitted write access outside container.',
          });
          if (this.policy.blockOnRootOrJailbreak) {
            blockingTriggered = true;
          }
        }
      }

      // 3. Dynamic instrumentation / hooking framework indicators (Frida, Xposed, Substrate)
      for (const hookPath of HOOK_FRAMEWORK_INDICATORS) {
        if (await this.probe.pathExists(hookPath)) {
          signals.push({
            code: 'HOOK_FRAMEWORK_DETECTED',
            severity: 'critical',
            detail: `Dynamic instrumentation indicator detected: ${hookPath}`,
          });
          if (this.policy.blockOnHooks) {
            blockingTriggered = true;
          }
          break;
        }
      }

      // 4. Runtime debugger attachment
      if (await this.probe.isDebuggerAttached()) {
        signals.push({
          code: 'DEBUGGER_ATTACHED',
          severity: 'high',
          detail: 'Active debugger session attached to process.',
        });
        if (this.policy.blockOnDebugger) {
          blockingTriggered = true;
        }
      }

      // 5. Emulator / Simulator check
      if (await this.probe.isEmulator()) {
        signals.push({
          code: 'EMULATOR_DETECTED',
          severity: 'medium',
          detail: 'Running inside an emulator or virtualized simulator.',
        });
        if (this.policy.blockOnEmulator) {
          blockingTriggered = true;
        }
      }

      // 6. Unsigned Android test-keys build signature
      if (platform === 'android') {
        const tags = await this.probe.getBuildTags();
        if (tags && tags.toLowerCase().includes('test-keys')) {
          signals.push({
            code: 'TEST_KEYS_BUILD',
            severity: 'high',
            detail: `OS build signed with untrusted tags: ${tags}`,
          });
          if (this.policy.blockOnTestKeys) {
            blockingTriggered = true;
          }
        }
      }
    } catch (error) {
      signals.push({
        code: 'PROBE_EXECUTION_ERROR',
        severity: 'high',
        detail: error instanceof Error ? error.message : 'Unknown integrity probe failure',
      });
      if (this.policy.failClosedOnProbeError) {
        blockingTriggered = true;
      }
    }

    const rawScore = signals.reduce((sum, s) => sum + SIGNAL_WEIGHTS[s.code], 0);
    const riskScore = Math.min(100, rawScore);
    const riskLevel = computeRiskLevel(riskScore);
    const isCompromised = signals.length > 0;

    const enforcedBlock = this.policy.enforcementMode === 'enforce' && blockingTriggered;
    const bypassedInDev = enforcedBlock && isDev && this.policy.allowDevBypass;
    const shouldBlockAccess = enforcedBlock && !bypassedInDev;

    const result: SecurityEvaluationResult = {
      isCompromised,
      shouldBlockAccess,
      bypassedInDev,
      riskLevel,
      riskScore,
      signals,
      evaluatedAt: new Date(now).toISOString(),
      platform,
    };

    this.cachedResult = result;
    this.cachedAtMs = now;
    return result;
  }
}

export const defaultDeviceSecurityService = new DeviceSecurityService();
