import {
  DeviceSecurityService,
  type SecurityProbeAdapter,
} from '../src/Services/DeviceSecurityService';

function createMockProbe(
  overrides: Partial<SecurityProbeAdapter> = {},
): SecurityProbeAdapter {
  return {
    getPlatform: () => 'android',
    isDevMode: () => false,
    pathExists: async () => false,
    canWriteSystemPath: async () => false,
    isEmulator: async () => false,
    isDebuggerAttached: async () => false,
    getBuildTags: async () => 'release-keys',
    ...overrides,
  };
}

describe('DeviceSecurityService', () => {
  it('passes cleanly on an uncompromised production Android device', async () => {
    const service = new DeviceSecurityService(createMockProbe());
    const result = await service.evaluate();

    expect(result.isCompromised).toBe(false);
    expect(result.shouldBlockAccess).toBe(false);
    expect(result.bypassedInDev).toBe(false);
    expect(result.riskLevel).toBe('low');
    expect(result.riskScore).toBe(0);
    expect(result.signals).toHaveLength(0);
  });

  it('blocks access on rooted Android device when su binary is present', async () => {
    const service = new DeviceSecurityService(
      createMockProbe({
        getPlatform: () => 'android',
        pathExists: async path => path === '/system/xbin/su',
      }),
    );

    const result = await service.evaluate();
    expect(result.isCompromised).toBe(true);
    expect(result.shouldBlockAccess).toBe(true);
    expect(result.riskLevel).toBe('critical');
    expect(result.signals.some(s => s.code === 'ROOT_BINARY_DETECTED')).toBe(true);
  });

  it('blocks access on jailbroken iOS device with writable system sandbox', async () => {
    const service = new DeviceSecurityService(
      createMockProbe({
        getPlatform: () => 'ios',
        pathExists: async path => path === '/Applications/Cydia.app',
        canWriteSystemPath: async () => true,
      }),
    );

    const result = await service.evaluate();
    expect(result.shouldBlockAccess).toBe(true);
    expect(result.riskScore).toBe(100);
    expect(result.signals.map(s => s.code)).toEqual(
      expect.arrayContaining(['JAILBREAK_ARTIFACT_DETECTED', 'WRITABLE_SYSTEM_SANDBOX']),
    );
  });

  it('detects dynamic hooking framework (Frida) and blocks in production', async () => {
    const service = new DeviceSecurityService(
      createMockProbe({
        pathExists: async path => path === '/data/local/tmp/frida-server',
      }),
    );

    const result = await service.evaluate();
    expect(result.shouldBlockAccess).toBe(true);
    expect(result.signals.some(s => s.code === 'HOOK_FRAMEWORK_DETECTED')).toBe(true);
  });

  it('allows dev bypass when running on emulator/debugger in __DEV__ mode', async () => {
    const service = new DeviceSecurityService(
      createMockProbe({
        isDevMode: () => true,
        isEmulator: async () => true,
        isDebuggerAttached: async () => true,
      }),
      { allowDevBypass: true },
    );

    const result = await service.evaluate();
    expect(result.isCompromised).toBe(true);
    expect(result.bypassedInDev).toBe(true);
    expect(result.shouldBlockAccess).toBe(false);
    expect(result.signals).toHaveLength(2);
  });

  it('fails closed when probe throws unexpectedly in enforce mode', async () => {
    const service = new DeviceSecurityService(
      createMockProbe({
        isEmulator: async () => {
          throw new Error('Native bridge unavailable');
        },
      }),
      { failClosedOnProbeError: true },
    );

    const result = await service.evaluate();
    expect(result.shouldBlockAccess).toBe(true);
    expect(result.signals.some(s => s.code === 'PROBE_EXECUTION_ERROR')).toBe(true);
  });

  it('detects Android test-keys build tags and honors warn mode without blocking', async () => {
    const service = new DeviceSecurityService(
      createMockProbe({
        getBuildTags: async () => 'test-keys',
      }),
      { enforcementMode: 'warn' },
    );

    const result = await service.evaluate();
    expect(result.isCompromised).toBe(true);
    expect(result.shouldBlockAccess).toBe(false);
    expect(result.signals.some(s => s.code === 'TEST_KEYS_BUILD')).toBe(true);
  });
});
