'use client';

/**
 * Hook for keeping the baseline in the address.
 */

import { useCallback, useEffect } from 'react';
import { useStore } from '@/store';
import {
  HOUSEHOLD,
  householdParams,
  moveHouseholdOutOfQuery,
  reloadOnHouseholdLink,
  setHouseholdParams,
} from '@/householdAddress';

export function useUrlSync() {
  const { baselineScenario, setBaselineScenario } = useStore();

  // Older links also hold a household. The page no longer uses it, and syncToUrl takes it out.
  useEffect(() => {
    moveHouseholdOutOfQuery(HOUSEHOLD);
    const baseline = new URLSearchParams(householdParams()).get('baseline');
    if (baseline === 'Current Law' || baseline === 'Current Policy') {
      setBaselineScenario(baseline);
    }
  }, [setBaselineScenario]);

  useEffect(reloadOnHouseholdLink, []);

  const syncToUrl = useCallback(() => {
    setHouseholdParams(new URLSearchParams({ baseline: baselineScenario }).toString());
  }, [baselineScenario]);

  // Sync to URL on state changes (debounced)
  useEffect(() => {
    const timeoutId = setTimeout(syncToUrl, 100);
    return () => clearTimeout(timeoutId);
  }, [syncToUrl]);

  return { syncToUrl };
}
