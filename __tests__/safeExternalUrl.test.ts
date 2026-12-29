import {
  isSafeExternalUrl,
  sanitizeExternalUrl,
  validateExternalUrl,
} from '../src/utils/safeExternalUrl';
import { buildReceiptDeepLink, parseDeepLink } from '../src/utils/deepLinkService';

describe('safeExternalUrl', () => {
  it('allows trusted HTTPS external domains', () => {
    const result = validateExternalUrl('https://abdelrahmangohry.github.io/3a-digital/');
    expect(result.valid).toBe(true);
    expect(result.normalizedUrl).toBe('https://abdelrahmangohry.github.io/3a-digital/');
    expect(isSafeExternalUrl('https://www.linkedin.com/in/abdelrahman-abdelhakim-87141852')).toBe(
      true,
    );
  });

  it('blocks javascript:, file:, data:, and insecure http: schemes', () => {
    expect(validateExternalUrl('javascript:alert(1)').reason).toBe('DISALLOWED_SCHEME');
    expect(validateExternalUrl('file:///etc/passwd').reason).toBe('DISALLOWED_SCHEME');
    expect(validateExternalUrl('data:text/html,<script>alert(1)</script>').reason).toBe(
      'DISALLOWED_SCHEME',
    );
    expect(validateExternalUrl('http://abdelrahmangohry.github.io/3a-digital/').reason).toBe(
      'DISALLOWED_SCHEME',
    );
  });

  it('blocks credential spoofing, untrusted domains, private IPs, and control characters', () => {
    expect(
      validateExternalUrl('https://abdelrahmangohry.github.io@evil.example/phish').reason,
    ).toBe('CREDENTIALS_NOT_ALLOWED');
    expect(validateExternalUrl('https://evil-phishing.example/login').reason).toBe(
      'UNTRUSTED_DOMAIN',
    );
    expect(
      validateExternalUrl('https://127.0.0.1:8080/admin', { allowedDomains: [] }).reason,
    ).toBe('PRIVATE_HOST_BLOCKED');
    expect(
      sanitizeExternalUrl('https://github.com/user\r\nInjected-Header: 1'),
    ).toBeNull();
  });
});

describe('deepLinkService', () => {
  it('parses valid VaultGuard transfer and receipt deep links', () => {
    expect(
      parseDeepLink('vaultguard://transfer?to=@omar.design&amount=145.5&note=Invoice%2042'),
    ).toEqual({
      route: 'Transfers',
      params: {
        to: '@omar.design',
        amount: 145.5,
        note: 'Invoice 42',
      },
    });

    expect(parseDeepLink('vaultguard://receipt/TX-123')).toEqual({
      route: 'ReceiptDetail',
      params: { transactionId: 'TX-123' },
    });

    expect(parseDeepLink('https://vaultguard.3adigital.dev/cards/card-vg-01')).toEqual({
      route: 'Cards',
      params: { cardId: 'card-vg-01' },
    });
  });

  it('rejects untrusted hosts, path traversal IDs, and invalid transfer amounts', () => {
    expect(parseDeepLink('https://evil.example/receipt/TX-123')).toBeNull();
    expect(parseDeepLink('vaultguard://receipt/../../etc/passwd')).toBeNull();
    expect(parseDeepLink('vaultguard://transfer?to=@valid&amount=-500')).toEqual({
      route: 'Transfers',
      params: { to: '@valid' },
    });
    expect(buildReceiptDeepLink('VG-2026-88412')).toBe('vaultguard://receipt/VG-2026-88412');
  });
});
