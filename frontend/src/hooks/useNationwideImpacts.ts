'use client';

import { useEffect, useMemo, useState } from 'react';
import type { BaselineScenario, PolicyConfig, YearImpact } from '@/types';
import { getReformName } from '@/utils/getReformName';

export const YEARS = Array.from({ length: 10 }, (_, i) => 2026 + i);

/** A stored result. Only the first year has the shares and the income groups. */
export type ImpactRecord = Record<string, string>;

/** The stored column for each tenth of people, from the lowest household incomes to the highest. */
const INCOME_GROUPS = [
  ['Bottom 10%', 'avg_income_change_p10_20'],
  ['10-20%', 'avg_income_change_p20_30'],
  ['20-30%', 'avg_income_change_p30_40'],
  ['30-40%', 'avg_income_change_p40_50'],
  ['40-50%', 'avg_income_change_p50_60'],
  ['50-60%', 'avg_income_change_p60_70'],
  ['60-70%', 'avg_income_change_p70_80'],
  ['70-80%', 'avg_income_change_p80_90'],
  ['80-90%', 'avg_income_change_p90_100'],
  ['Top 10%', 'avg_income_change_p100_110'],
];

/** A stored number. An empty or missing one must not count as zero. */
function stored(record: ImpactRecord, column: string): number {
  const text: unknown = record[column];
  const value = typeof text === 'string' && text.trim() ? Number(text) : NaN;
  if (!Number.isFinite(value)) throw new Error(`No ${column} for ${record.reform}`);
  return value;
}

function storedPercent(record: ImpactRecord, column: string): number {
  const value = stored(record, column);
  if (value < 0 || value > 100) throw new Error(`No ${column} for ${record.reform}`);
  return value;
}

/** One policy's results for every year. Throws if any number is missing. */
export function selectImpacts(
  records: ImpactRecord[][],
  policy: PolicyConfig,
  baseline: BaselineScenario
): YearImpact[] {
  return YEARS.map((year, i) => {
    const reform = getReformName(policy, baseline, year);
    const record = records[i].find((r) => r.reform === reform && r.baseline === baseline);
    if (!record) throw new Error(`No result for ${reform}`);
    return {
      year,
      totalChange: stored(record, 'total_income_change'),
      ...(i === 0 && {
        incomes: {
          percentBetterOff: storedPercent(record, 'percent_better_off'),
          percentWorseOff: storedPercent(record, 'percent_worse_off'),
          incomeGroups: INCOME_GROUPS.map(([group, column]) => ({ group, change: stored(record, column) })),
        },
      }),
    };
  });
}

async function loadYear(year: number): Promise<ImpactRecord[]> {
  const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_PATH || ''}/data/impacts_${year}.json`);
  if (!response.ok) throw new Error(`Results for ${year}: ${response.status}`);
  return response.json();
}

/** The chosen policy's results, once every year has loaded. */
export function useNationwideImpacts(policy: PolicyConfig, baseline: BaselineScenario) {
  const [records, setRecords] = useState<ImpactRecord[][] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    Promise.all(YEARS.map(loadYear)).then(setRecords, () => setFailed(true));
  }, []);

  return useMemo(() => {
    if (failed || !records) return { impacts: null, error: failed };
    try {
      return { impacts: selectImpacts(records, policy, baseline), error: false };
    } catch {
      return { impacts: null, error: true };
    }
  }, [records, failed, policy, baseline]);
}
