import { readFileSync } from 'node:fs';
import { YEARS, type ImpactRecord } from '@/hooks/useNationwideImpacts';

/** The results the page loads, one list for each year. */
export const storedImpacts: ImpactRecord[][] = YEARS.map((year) =>
  JSON.parse(readFileSync(`public/data/impacts_${year}.json`, 'utf8'))
);
