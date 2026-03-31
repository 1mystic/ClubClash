import { useMemo } from 'react';
import { useTenant } from '@/tenancy/TenantContext';

export type FeatureKey = 'leaderboard' | 'events';

export function useFeature(feature: FeatureKey) {
  const tenantState = useTenant();

  return useMemo(() => {
    if (tenantState.status !== 'ready') {
      return { enabled: false, status: tenantState.status as 'loading' | 'invalid' | 'error' };
    }

    const enabled = tenantState.tenant.features?.[feature] === true;
    return { enabled, status: 'ready' as const };
  }, [tenantState, feature]);
}

