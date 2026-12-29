import { TRUSTED_EXTERNAL_DOMAINS } from './Constants';

export type UrlRejectionReason =
  | 'EMPTY_OR_INVALID'
  | 'DISALLOWED_SCHEME'
  | 'CREDENTIALS_NOT_ALLOWED'
  | 'HOST_MISSING'
  | 'UNTRUSTED_DOMAIN'
  | 'PRIVATE_HOST_BLOCKED'
  | 'CONTROL_CHARS_DETECTED';

export interface UrlValidationOptions {
  /** Allowed URL protocols (default: https: only). */
  allowedProtocols?: readonly string[];
  /** Optional explicit domain allowlist. Pass empty array to disable domain restriction. */
  allowedDomains?: readonly string[];
  /** Block localhost / IPv4 loopback / RFC1918 private addresses (default: true). */
  blockPrivateHosts?: boolean;
}

export interface UrlValidationResult {
  valid: boolean;
  normalizedUrl: string | null;
  reason?: UrlRejectionReason;
}

const DEFAULT_PROTOCOLS: readonly string[] = ['https:'];

const PRIVATE_HOST_PATTERNS: readonly RegExp[] = [
  /^localhost$/i,
  /^127\.\d{1,3}\.\d{1,3}\.\d{1,3}$/,
  /^10\.\d{1,3}\.\d{1,3}\.\d{1,3}$/,
  /^192\.168\.\d{1,3}\.\d{1,3}$/,
  /^172\.(1[6-9]|2\d|3[0-1])\.\d{1,3}\.\d{1,3}$/,
  /^0\.0\.0\.0$/,
  /^\[?::1\]?$/,
];

function isPrivateHost(hostname: string): boolean {
  return PRIVATE_HOST_PATTERNS.some(pattern => pattern.test(hostname));
}

function matchesAllowedDomain(hostname: string, allowedDomains: readonly string[]): boolean {
  const lowerHost = hostname.toLowerCase();
  return allowedDomains.some(domain => {
    const cleanDomain = domain.toLowerCase().trim();
    if (!cleanDomain) {
      return false;
    }
    return lowerHost === cleanDomain || lowerHost.endsWith(`.${cleanDomain}`);
  });
}

/**
 * Validates an external URL against scheme, credential, private-network,
 * control-character, and domain allowlist guardrails.
 */
export function validateExternalUrl(
  rawUrl: string,
  options: UrlValidationOptions = {},
): UrlValidationResult {
  if (typeof rawUrl !== 'string') {
    return { valid: false, normalizedUrl: null, reason: 'EMPTY_OR_INVALID' };
  }

  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return { valid: false, normalizedUrl: null, reason: 'EMPTY_OR_INVALID' };
  }

  // Reject ASCII control characters, newlines, and tabs that can smuggle payloads
  if (/[\u0000-\u001F\u007F]/.test(trimmed)) {
    return { valid: false, normalizedUrl: null, reason: 'CONTROL_CHARS_DETECTED' };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { valid: false, normalizedUrl: null, reason: 'EMPTY_OR_INVALID' };
  }

  const allowedProtocols = options.allowedProtocols ?? DEFAULT_PROTOCOLS;
  if (!allowedProtocols.includes(parsed.protocol.toLowerCase())) {
    return { valid: false, normalizedUrl: null, reason: 'DISALLOWED_SCHEME' };
  }

  // Reject embedded credentials (classic phishing vector: https://trusted.com@evil.com)
  if (parsed.username || parsed.password) {
    return { valid: false, normalizedUrl: null, reason: 'CREDENTIALS_NOT_ALLOWED' };
  }

  if (!parsed.hostname) {
    return { valid: false, normalizedUrl: null, reason: 'HOST_MISSING' };
  }

  const blockPrivate = options.blockPrivateHosts ?? true;
  if (blockPrivate && isPrivateHost(parsed.hostname)) {
    return { valid: false, normalizedUrl: null, reason: 'PRIVATE_HOST_BLOCKED' };
  }

  const allowedDomains =
    options.allowedDomains !== undefined ? options.allowedDomains : TRUSTED_EXTERNAL_DOMAINS;
  if (allowedDomains.length > 0 && !matchesAllowedDomain(parsed.hostname, allowedDomains)) {
    return { valid: false, normalizedUrl: null, reason: 'UNTRUSTED_DOMAIN' };
  }

  return {
    valid: true,
    normalizedUrl: parsed.toString(),
  };
}

export function isSafeExternalUrl(rawUrl: string, options?: UrlValidationOptions): boolean {
  return validateExternalUrl(rawUrl, options).valid;
}

export function sanitizeExternalUrl(
  rawUrl: string,
  options?: UrlValidationOptions,
): string | null {
  const result = validateExternalUrl(rawUrl, options);
  return result.valid ? result.normalizedUrl : null;
}
