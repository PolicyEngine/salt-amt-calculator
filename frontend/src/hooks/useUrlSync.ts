'use client';

/**
 * Hook for keeping the baseline in the address.
 */

import { useEffect } from 'react';
import { useStore } from '@/store';
import { baselineInAddress, dropHousehold, putBaselineInAddress } from '@/householdAddress';

export function useUrlSync() {
  const { baselineScenario, setBaselineScenario } = useStore();

  // Read the address now, and again when a link to this page opens in the same tab.
  useEffect(() => {
    const read = () => {
      dropHousehold();
      const baseline = baselineInAddress();
      if (baseline) setBaselineScenario(baseline);
    };
    read();
    window.addEventListener('hashchange', read);
    return () => window.removeEventListener('hashchange', read);
  }, [setBaselineScenario]);

  // Wait a moment, so the baseline just read is written, not the one before it.
  useEffect(() => {
    const timeoutId = setTimeout(() => putBaselineInAddress(baselineScenario), 100);
    return () => clearTimeout(timeoutId);
  }, [baselineScenario]);
}
