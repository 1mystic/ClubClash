import React from 'react';
import type { FeatureKey } from './useFeature';
import { useFeature } from './useFeature';

export function RequireFeature({
  feature,
  fallback,
  children,
}: {
  feature: FeatureKey;
  fallback?: React.ReactNode;
  children: React.ReactNode;
}) {
  const { enabled } = useFeature(feature);
  if (enabled) return <>{children}</>;

  return (
    <>
      {fallback ?? (
        <div className="bg-school-paper border-2 border-stone-200 rounded-3xl shadow-[6px_6px_0px_0px_rgba(231,229,228,1)] p-8">
          <h2 className="text-2xl font-extrabold mb-2">Feature disabled</h2>
          <p className="text-stone-600">
            This feature isn’t enabled for your tenant.
          </p>
        </div>
      )}
    </>
  );
}

