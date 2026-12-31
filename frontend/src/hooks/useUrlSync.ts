'use client';

/**
 * Hook for taking the baseline from the address.
 */

import { useEffect } from 'react';
import { useStore } from '@/store';
import { baselineInAddress, dropHousehold } from '@/householdAddress';

export function useUrlSync() {
  const setBaselineScenario = useStore((state) => state.setBaselineScenario);

  // Read the address now, and again when a link to this page opens in the same
  // tab, or on Back and Forward. An address without a baseline means the first
  // one, as it does when the page loads. A section, such as #questions, says nothing.
  useEffect(() => {
    const read = () => {
      const { hash } = window.location;
      const isSection = hash !== '' && !hash.includes('=');
      dropHousehold();
      const baseline = baselineInAddress();
      if (baseline || !isSection) setBaselineScenario(baseline ?? 'Current Law');
    };
    read();
    window.addEventListener('hashchange', read);
    return () => window.removeEventListener('hashchange', read);
  }, [setBaselineScenario]);
}
