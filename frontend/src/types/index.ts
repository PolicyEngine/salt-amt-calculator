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

/** A policy's effect in one year. Later years have only the total. */
export interface YearImpact {
  year: number;
  /** Change in federal income tax revenue, in dollars. */
  totalChange: number;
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

/** The page opens on the $10,000 cap, with everything else as in current law. */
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
