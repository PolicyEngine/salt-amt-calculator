/**
 * Type definitions for the SALT-AMT calculator.
 */

export interface PolicyConfig {
  saltCap: string;
  saltMarriageBonus: boolean;
  saltPhaseout: string;
  saltRepealed: boolean;
  amtExemption: string;
  amtPhaseout: string;
  amtRepealed: boolean;
  amtEliminateMarriagePenalty: boolean;
  otherTcjaProvisionsExtended: string;
}

/** A policy's effect in one year. Only the first year has the effect on incomes. */
export interface YearImpact {
  year: number;
  /** Change in federal income tax revenue, in dollars. */
  totalChange: number;
  incomes?: IncomeImpact;
}

export interface IncomeImpact {
  percentBetterOff: number;
  percentWorseOff: number;
  incomeGroups: { group: string; change: number }[];
}

export type BaselineScenario = 'Current Law' | 'Current Policy';

export const SALT_CAP_OPTIONS = [
  'Current Policy ($10k)',
  '$15k',
  '$100k',
  'Current Law (Uncapped)',
] as const;

export const AMT_EXEMPTION_OPTIONS = [
  'Current Law ($70,600 Single, $109,800 Joint)',
  'Current Policy ($89,925 Single, $139,850 Joint)',
] as const;

export const AMT_PHASEOUT_OPTIONS = [
  'Current Law ($156,900 Single, $209,200 Joint)',
  'Current Policy ($639,300 Single, $1,278,575 Joint)',
] as const;

export const SALT_PHASEOUT_OPTIONS = [
  'None',
  '10% for income over 200k (400k joint)',
] as const;

export const OTHER_TCJA_OPTIONS = [
  'Current Law',
  'Current Policy (Extended)',
] as const;

/**
 * What the page calls each option. The stored results say "current law" and
 * "current policy", but neither is the law any more.
 */
export const OPTION_LABELS: Record<string, string> = {
  'Current Policy ($10k)': '$10k (set by the 2017 tax cuts)',
  'Current Law (Uncapped)': 'No cap',
  'Current Law ($70,600 Single, $109,800 Joint)': '2017 tax cuts expired ($70,600 single, $109,800 joint)',
  'Current Policy ($89,925 Single, $139,850 Joint)': '2017 tax cuts extended ($89,925 single, $139,850 joint)',
  'Current Law ($156,900 Single, $209,200 Joint)': '2017 tax cuts expired ($156,900 single, $209,200 joint)',
  'Current Policy ($639,300 Single, $1,278,575 Joint)': '2017 tax cuts extended ($639,300 single, $1,278,575 joint)',
  'Current Law': 'Expired',
  'Current Policy (Extended)': 'Extended',
};

/** The page opens on the $10,000 cap, with the other 2017 tax cuts expired. */
export const DEFAULT_POLICY: PolicyConfig = {
  saltCap: 'Current Policy ($10k)',
  saltMarriageBonus: false,
  saltPhaseout: 'None',
  saltRepealed: false,
  amtExemption: 'Current Law ($70,600 Single, $109,800 Joint)',
  amtPhaseout: 'Current Law ($156,900 Single, $209,200 Joint)',
  amtRepealed: false,
  amtEliminateMarriagePenalty: false,
  otherTcjaProvisionsExtended: 'Current Law',
};
