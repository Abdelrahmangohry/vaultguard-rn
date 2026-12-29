import { APP_CONFIG } from '../utils/Constants';
import { isSoftUpdateAvailable, isUpdateRequired } from '../utils/versionUtils';

export interface RemoteVersionPolicy {
  minimumSupportedVersion: string;
  latestVersion: string;
  releaseNotes: string[];
  storeUrl: string;
}

export interface ForceUpdateCheckResult {
  currentVersion: string;
  minimumSupportedVersion: string;
  latestVersion: string;
  isMandatoryUpdate: boolean;
  isOptionalUpdate: boolean;
  releaseNotes: string[];
  storeUrl: string;
}

const DEFAULT_VERSION_POLICY: RemoteVersionPolicy = {
  minimumSupportedVersion: '1.2.0',
  latestVersion: '1.4.0',
  releaseNotes: [
    'Hardened runtime tamper detection and hook probe telemetry',
    'Instant bilingual HTML/PDF transaction receipt generation',
    'Improved RTL layout fidelity across Virtual Cards & Transfers',
  ],
  storeUrl: APP_CONFIG.APP_STORE_URL,
};

export async function checkForceUpdateStatus(
  currentVersion: string = APP_CONFIG.APP_VERSION,
  fetchPolicy?: () => Promise<RemoteVersionPolicy>,
): Promise<ForceUpdateCheckResult> {
  let policy = DEFAULT_VERSION_POLICY;

  if (fetchPolicy) {
    try {
      policy = await fetchPolicy();
    } catch {
      policy = DEFAULT_VERSION_POLICY;
    }
  }

  const isMandatoryUpdate = isUpdateRequired(currentVersion, policy.minimumSupportedVersion);
  const isOptionalUpdate = isSoftUpdateAvailable(
    currentVersion,
    policy.minimumSupportedVersion,
    policy.latestVersion,
  );

  return {
    currentVersion,
    minimumSupportedVersion: policy.minimumSupportedVersion,
    latestVersion: policy.latestVersion,
    isMandatoryUpdate,
    isOptionalUpdate,
    releaseNotes: policy.releaseNotes,
    storeUrl: policy.storeUrl,
  };
}
