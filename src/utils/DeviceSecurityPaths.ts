/**
 * Curated, standard OS-level security indicator paths used for
 * defense-in-depth runtime posture evaluation.
 */

export const ANDROID_ROOT_BINARY_PATHS: readonly string[] = Object.freeze([
  '/system/app/Superuser.apk',
  '/sbin/su',
  '/system/bin/su',
  '/system/xbin/su',
  '/data/local/xbin/su',
  '/data/local/bin/su',
  '/system/sd/xbin/su',
  '/system/bin/failsafe/su',
  '/data/local/su',
  '/su/bin/su',
  '/sbin/.magisk',
  '/data/adb/magisk',
]);

export const IOS_JAILBREAK_PATHS: readonly string[] = Object.freeze([
  '/Applications/Cydia.app',
  '/Applications/Sileo.app',
  '/Applications/Zebra.app',
  '/Library/MobileSubstrate/MobileSubstrate.dylib',
  '/bin/bash',
  '/usr/sbin/sshd',
  '/etc/apt',
  '/private/var/lib/apt/',
  '/private/var/stash',
  '/usr/bin/ssh',
]);

export const HOOK_FRAMEWORK_INDICATORS: readonly string[] = Object.freeze([
  '/data/local/tmp/frida-server',
  '/data/local/tmp/re.frida.server',
  '/usr/lib/frida/frida-agent.dylib',
  '/system/framework/XposedBridge.jar',
  '/Library/Frameworks/CydiaSubstrate.framework',
  '/usr/lib/libcycript.dylib',
]);

export const IOS_WRITABLE_SANDBOX_CANARY_PATH = '/private/vaultguard_integrity_probe.txt';

export function getRootPathsForPlatform(platform: 'android' | 'ios' | 'other'): readonly string[] {
  if (platform === 'android') {
    return ANDROID_ROOT_BINARY_PATHS;
  }
  if (platform === 'ios') {
    return IOS_JAILBREAK_PATHS;
  }
  return [];
}
