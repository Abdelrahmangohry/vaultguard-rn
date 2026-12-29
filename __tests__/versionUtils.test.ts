import {
  compareVersions,
  isSoftUpdateAvailable,
  isUpdateRequired,
  parseSemVer,
} from '../src/utils/versionUtils';

describe('versionUtils (SemVer)', () => {
  it('parses standard, prefixed, and prerelease semantic versions', () => {
    expect(parseSemVer('v1.4.2')).toEqual({
      major: 1,
      minor: 4,
      patch: 2,
      prerelease: [],
      raw: 'v1.4.2',
    });

    expect(parseSemVer('2.0.0-rc.1+build.44')).toEqual({
      major: 2,
      minor: 0,
      patch: 0,
      prerelease: ['rc', '1'],
      raw: '2.0.0-rc.1+build.44',
    });

    expect(parseSemVer('invalid-version')).toBeNull();
  });

  it('compares major, minor, patch, and prerelease precedence accurately', () => {
    expect(compareVersions('1.2.0', '1.4.0')).toBe(-1);
    expect(compareVersions('1.4.0', '1.4.0')).toBe(0);
    expect(compareVersions('2.0.0', '1.9.9')).toBe(1);
    expect(compareVersions('1.4.0-rc.1', '1.4.0')).toBe(-1);
    expect(compareVersions('1.4.0-alpha.2', '1.4.0-alpha.10')).toBe(-1);
    expect(compareVersions('1.4', '1.4.0')).toBe(0);
  });

  it('enforces mandatory updates only when current version is strictly lower', () => {
    expect(isUpdateRequired('1.1.9', '1.2.0')).toBe(true);
    expect(isUpdateRequired('1.2.0-beta.1', '1.2.0')).toBe(true);
    expect(isUpdateRequired('1.2.0', '1.2.0')).toBe(false);
    expect(isUpdateRequired('1.4.0', '1.2.0')).toBe(false);
    expect(isUpdateRequired('not-semver', '1.2.0')).toBe(false);
  });

  it('distinguishes optional soft updates from mandatory updates', () => {
    expect(isSoftUpdateAvailable('1.3.0', '1.2.0', '1.4.0')).toBe(true);
    expect(isSoftUpdateAvailable('1.4.0', '1.2.0', '1.4.0')).toBe(false);
    expect(isSoftUpdateAvailable('1.1.0', '1.2.0', '1.4.0')).toBe(false);
  });
});
