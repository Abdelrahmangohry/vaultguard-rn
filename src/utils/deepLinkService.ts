import { APP_CONFIG } from './Constants';

export type ParsedDeepLink =
  | {
      route: 'Transfers';
      params: {
        to?: string;
        amount?: number;
        note?: string;
      };
    }
  | {
      route: 'ReceiptDetail';
      params: {
        transactionId: string;
      };
    }
  | {
      route: 'Cards';
      params: {
        cardId?: string;
      };
    }
  | {
      route: 'Notifications';
      params: Record<string, never>;
    }
  | {
      route: 'Settings';
      params: {
        section?: 'security' | 'appearance' | 'language';
      };
    };

const SAFE_ID_PATTERN = /^[A-Za-z0-9._@-]{1,64}$/;
const MAX_NOTE_LENGTH = 140;

function sanitizeText(value: string | null, maxLength: number): string | undefined {
  if (!value) {
    return undefined;
  }
  const cleaned = value.replace(/[\u0000-\u001F\u007F<>]/g, '').trim();
  if (!cleaned) {
    return undefined;
  }
  return cleaned.slice(0, maxLength);
}

function parsePositiveAmount(raw: string | null): number | undefined {
  if (!raw) {
    return undefined;
  }
  const parsed = Number.parseFloat(raw);
  if (!Number.isFinite(parsed) || parsed <= 0 || parsed > 1_000_000) {
    return undefined;
  }
  return Math.round(parsed * 100) / 100;
}

/**
 * Parses and validates VaultGuard custom scheme (`vaultguard://...`) and
 * trusted universal links (`https://vaultguard.3adigital.dev/...`).
 * Returns null for unrecognized hosts, schemes, or malformed parameters.
 */
export function parseDeepLink(rawUrl: string): ParsedDeepLink | null {
  if (typeof rawUrl !== 'string' || !rawUrl.trim()) {
    return null;
  }

  const trimmed = rawUrl.trim();
  // Reject dot-segment path traversal or backslash smuggling before WHATWG URL normalization
  if (/(?:^|[/\\])\.\.(?:[/\\]|$)|%2e%2e|\\/i.test(trimmed)) {
    return null;
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }

  const scheme = parsed.protocol.replace(':', '').toLowerCase();
  const isCustomScheme = scheme === APP_CONFIG.DEEP_LINK_SCHEME;
  const isUniversalLink =
    scheme === 'https' && parsed.hostname.toLowerCase() === APP_CONFIG.UNIVERSAL_LINK_HOST;

  if (!isCustomScheme && !isUniversalLink) {
    return null;
  }

  // For custom schemes (vaultguard://receipt/TX-123), hostname is the first path segment
  const rawSegments = isCustomScheme
    ? [parsed.hostname, ...parsed.pathname.split('/')]
    : parsed.pathname.split('/');

  const segments = rawSegments.map(s => s.trim()).filter(Boolean);
  if (segments.length === 0) {
    return null;
  }

  const head = segments[0].toLowerCase();

  if (head === 'transfer') {
    const rawTo = parsed.searchParams.get('to');
    const to = rawTo && SAFE_ID_PATTERN.test(rawTo.trim()) ? rawTo.trim() : undefined;
    const amount = parsePositiveAmount(parsed.searchParams.get('amount'));
    const note = sanitizeText(parsed.searchParams.get('note'), MAX_NOTE_LENGTH);

    return {
      route: 'Transfers',
      params: {
        ...(to ? { to } : {}),
        ...(amount !== undefined ? { amount } : {}),
        ...(note ? { note } : {}),
      },
    };
  }

  if (head === 'receipt') {
    if (segments.length > 2) {
      return null;
    }
    const txId = segments[1] ?? parsed.searchParams.get('id') ?? '';
    if (!SAFE_ID_PATTERN.test(txId)) {
      return null;
    }
    return {
      route: 'ReceiptDetail',
      params: { transactionId: txId },
    };
  }

  if (head === 'cards') {
    if (segments.length > 2) {
      return null;
    }
    const cardId = segments[1];
    if (cardId && !SAFE_ID_PATTERN.test(cardId)) {
      return null;
    }
    return {
      route: 'Cards',
      params: cardId ? { cardId } : {},
    };
  }

  if (head === 'notifications') {
    return {
      route: 'Notifications',
      params: {},
    };
  }

  if (head === 'settings') {
    const section = segments[1]?.toLowerCase();
    const validSection =
      section === 'security' || section === 'appearance' || section === 'language'
        ? section
        : undefined;
    return {
      route: 'Settings',
      params: validSection ? { section: validSection } : {},
    };
  }

  return null;
}

export function buildReceiptDeepLink(transactionId: string): string {
  return `${APP_CONFIG.DEEP_LINK_SCHEME}://receipt/${encodeURIComponent(transactionId)}`;
}
