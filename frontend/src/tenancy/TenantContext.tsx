import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { TenantConfig } from './types';
import { getSubdomainFromHostname } from './subdomain';
import { fetchTenantBySubdomain } from './tenantLoader';

type TenantState =
  | { status: 'loading' }
  | { status: 'ready'; tenant: TenantConfig }
  | { status: 'invalid'; reason: string }
  | { status: 'error'; error: unknown };

const TenantContext = createContext<TenantState | null>(null);

export function useTenant() {
  const ctx = useContext(TenantContext);
  if (!ctx) throw new Error('useTenant must be used within TenantProvider');
  return ctx;
}

type CachedTenantTheme = {
  primary?: string;
  secondary?: string;
  logoUrl?: string;
};

function cacheKeyForSubdomain(subdomain: string) {
  return `cc:tenantTheme:${subdomain.toLowerCase()}`;
}

function applyThemeToDocument(tenant: TenantConfig) {
  const root = document.documentElement;
  const primary = tenant.theme?.primaryColor ?? '';
  const secondary = tenant.theme?.secondaryColor ?? '';
  const logoUrl = tenant.logoUrl ?? '';

  if (primary) root.style.setProperty('--tenant-primary', primary);
  if (secondary) root.style.setProperty('--tenant-secondary', secondary);
  if (typeof logoUrl === 'string') root.style.setProperty('--tenant-logo-url', logoUrl);
}

export function TenantProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<TenantState>({ status: 'loading' });

  useEffect(() => {
    let cancelled = false;

    async function run() {
      try {
        const host = window.location.hostname;
        const sub = getSubdomainFromHostname(host);

        const resolvedSubdomain =
          sub.kind === 'ok'
            ? sub.subdomain
            : (import.meta.env.VITE_DEFAULT_TENANT as string | undefined);

        if (!resolvedSubdomain || resolvedSubdomain.trim().length === 0) {
          const reason =
            sub.kind === 'invalid'
              ? sub.reason
              : 'No tenant subdomain found (set VITE_DEFAULT_TENANT for localhost/dev).';
          if (!cancelled) setState({ status: 'invalid', reason });
          return;
        }

        const tenant = await fetchTenantBySubdomain(resolvedSubdomain);
        if (!tenant) {
          if (!cancelled) setState({ status: 'invalid', reason: `Unknown tenant: ${resolvedSubdomain}` });
          return;
        }

        if (!cancelled) {
          applyThemeToDocument(tenant);
          // Cache the visual theme so reloads can paint without flicker.
          const cached: CachedTenantTheme = {
            primary: tenant.theme?.primaryColor,
            secondary: tenant.theme?.secondaryColor,
            logoUrl: tenant.logoUrl ?? undefined,
          };
          try {
            localStorage.setItem(cacheKeyForSubdomain(resolvedSubdomain), JSON.stringify(cached));
          } catch {
            // ignore (storage may be blocked)
          }
          setState({ status: 'ready', tenant });
        }
      } catch (error) {
        if (!cancelled) setState({ status: 'error', error });
      }
    }

    run();
    return () => {
      cancelled = true;
    };
  }, []);

  const value = useMemo(() => state, [state]);
  return <TenantContext.Provider value={value}>{children}</TenantContext.Provider>;
}

