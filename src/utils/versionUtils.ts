export interface ParsedSemVer {
  major: number;
  minor: number;
  patch: number;
  prerelease: string[];
  raw: string;
}

const SEMVER_PATTERN =
  /^v?(\d+)(?:\.(\d+))?(?:\.(\d+))?(?:-([0-9A-Za-z.-]+))?(?:\+[0-9A-Za-z.-]+)?$/;

/**
 * Parses a semantic version string (e.g. "1.4.0", "v2.0.1-rc.1", "1.4").
 * Returns null when the input is malformed.
 */
export function parseSemVer(version: string): ParsedSemVer | null {
  if (typeof version !== 'string') {
    return null;
  }
  const trimmed = version.trim();
  const match = SEMVER_PATTERN.exec(trimmed);
  if (!match) {
    return null;
  }

  const major = Number.parseInt(match[1], 10);
  const minor = match[2] !== undefined ? Number.parseInt(match[2], 10) : 0;
  const patch = match[3] !== undefined ? Number.parseInt(match[3], 10) : 0;

  if (!Number.isSafeInteger(major) || !Number.isSafeInteger(minor) || !Number.isSafeInteger(patch)) {
    return null;
  }

  const prerelease = match[4] ? match[4].split('.').filter(Boolean) : [];

  return {
    major,
    minor,
    patch,
    prerelease,
    raw: trimmed,
  };
}

function comparePrereleaseIdentifiers(a: string[], b: string[]): -1 | 0 | 1 {
  // Stable release has higher precedence than any prerelease of the same version
  if (a.length === 0 && b.length === 0) {
    return 0;
  }
  if (a.length === 0) {
    return 1;
  }
  if (b.length === 0) {
    return -1;
  }

  const maxLen = Math.max(a.length, b.length);
  for (let i = 0; i < maxLen; i += 1) {
    const idA = a[i];
    const idB = b[i];
    if (idA === undefined) {
      return -1;
    }
    if (idB === undefined) {
      return 1;
    }
    if (idA === idB) {
      continue;
    }

    const numA = /^\d+$/.test(idA) ? Number.parseInt(idA, 10) : null;
    const numB = /^\d+$/.test(idB) ? Number.parseInt(idB, 10) : null;

    if (numA !== null && numB !== null) {
      return numA < numB ? -1 : 1;
    }
    // Numeric identifiers always have lower precedence than non-numeric identifiers (SemVer 2.0.0)
    if (numA !== null) {
      return -1;
    }
    if (numB !== null) {
      return 1;
    }
    return idA < idB ? -1 : 1;
  }

  return 0;
}

/**
 * Compares two SemVer strings.
 * Returns -1 if versionA < versionB, 0 if equal, 1 if versionA > versionB.
 * Throws an Error if either string is not valid SemVer.
 */
export function compareVersions(versionA: string, versionB: string): -1 | 0 | 1 {
  const a = parseSemVer(versionA);
  const b = parseSemVer(versionB);

  if (!a || !b) {
    throw new Error(`Invalid SemVer comparison: "${versionA}" vs "${versionB}"`);
  }

  if (a.major !== b.major) {
    return a.major < b.major ? -1 : 1;
  }
  if (a.minor !== b.minor) {
    return a.minor < b.minor ? -1 : 1;
  }
  if (a.patch !== b.patch) {
    return a.patch < b.patch ? -1 : 1;
  }

  return comparePrereleaseIdentifiers(a.prerelease, b.prerelease);
}

/**
 * Returns true if currentVersion is strictly below minimumRequiredVersion.
 * Returns false defensively if either version cannot be parsed.
 */
export function isUpdateRequired(
  currentVersion: string,
  minimumRequiredVersion: string,
): boolean {
  try {
    return compareVersions(currentVersion, minimumRequiredVersion) < 0;
  } catch {
    return false;
  }
}

/**
 * Returns true if a newer optional release is available while meeting the minimum requirement.
 */
export function isSoftUpdateAvailable(
  currentVersion: string,
  minimumRequiredVersion: string,
  latestVersion: string,
): boolean {
  try {
    const meetsMinimum = compareVersions(currentVersion, minimumRequiredVersion) >= 0;
    const behindLatest = compareVersions(currentVersion, latestVersion) < 0;
    return meetsMinimum && behindLatest;
  } catch {
    return false;
  }
}
