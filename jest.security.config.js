/**
 * Dedicated Security & Guardrails Jest Configuration.
 * Runs fast, pure-Node security posture, URL sanitization, deep-link validation,
 * and SemVer enforcement suites without requiring native simulator bridges.
 */
module.exports = {
  testEnvironment: 'node',
  transform: {
    '^.+\\.tsx?$': [
      'ts-jest',
      {
        isolatedModules: true,
        tsconfig: {
          module: 'commonjs',
          esModuleInterop: true,
          strict: true,
        },
      },
    ],
  },
  testMatch: [
    '**/__tests__/DeviceSecurityService.test.ts',
    '**/__tests__/safeExternalUrl.test.ts',
    '**/__tests__/versionUtils.test.ts',
  ],
  moduleFileExtensions: ['ts', 'tsx', 'js', 'json'],
  verbose: true,
};
