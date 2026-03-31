export type SubdomainResult =
  | { kind: 'ok'; subdomain: string }
  | { kind: 'missing' }
  | { kind: 'invalid'; reason: string };

function normalizeLabel(label: string) {
  return label.trim().toLowerCase();
}

// Examples:
// - iitb.app.com -> iitb
// - vit.app.com -> vit
// - iitb.localhost -> iitb
// - localhost -> missing (use VITE_DEFAULT_TENANT)
export function getSubdomainFromHostname(hostname: string): SubdomainResult {
  const host = hostname.split(':')[0] ?? '';
  const parts = host.split('.').map(normalizeLabel).filter(Boolean);

  if (parts.length === 0) return { kind: 'invalid', reason: 'Empty hostname' };

  if (parts[0] === 'localhost' || parts[0] === '127' || parts[0] === '[::1]') {
    return { kind: 'missing' };
  }

  // tenant.localhost
  if (parts.length === 2 && parts[1] === 'localhost') {
    return { kind: 'ok', subdomain: parts[0]! };
  }

  // For standard domains like tenant.app.com -> take the first label.
  if (parts.length >= 3) {
    const sub = parts[0]!;
    if (sub === 'www') return { kind: 'missing' };
    if (!/^[a-z0-9-]{2,63}$/.test(sub)) {
      return { kind: 'invalid', reason: 'Subdomain has invalid characters' };
    }
    return { kind: 'ok', subdomain: sub };
  }

  // e.g. app.com with no tenant label
  return { kind: 'missing' };
}

