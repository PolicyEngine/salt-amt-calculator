/**
 * The policy and the baseline in plain words, so the results say what they are for.
 */

import { DEFAULT_POLICY, type BaselineScenario, type PolicyConfig } from '@/types';

const SALT_CAPS: Record<string, string | undefined> = {
  'Current Policy ($10k)': '$10,000 SALT cap',
  '$15k': '$15,000 SALT cap',
  '$100k': '$100,000 SALT cap',
};

const EXPIRED = 'as before the 2017 tax cuts';
const TAX_CUTS = 'as the 2017 tax cuts set it';

export const baselineName = (baseline: BaselineScenario) =>
  baseline === 'Current Law' ? 'letting the 2017 tax cuts expire' : 'extending the 2017 tax cuts';

function describeSalt({ saltRepealed, saltCap, saltMarriageBonus, saltPhaseout }: PolicyConfig) {
  if (saltRepealed) return 'No SALT deduction';
  const cap = SALT_CAPS[saltCap];
  return [
    cap ?? 'No SALT cap',
    ...(cap && saltMarriageBonus ? ['doubled for married couples'] : []),
    ...(saltPhaseout !== 'None' ? ['with the deduction phased out at higher incomes'] : []),
  ].join(', ');
}

function describeAmt({ amtRepealed, amtExemption, amtPhaseout, amtEliminateMarriagePenalty }: PolicyConfig) {
  if (amtRepealed) return 'no AMT';
  const exemption = amtExemption === DEFAULT_POLICY.amtExemption ? EXPIRED : TAX_CUTS;
  const threshold = amtPhaseout === DEFAULT_POLICY.amtPhaseout ? EXPIRED : TAX_CUTS;
  if (exemption !== threshold) return `AMT exemption ${exemption}, AMT phaseout threshold ${threshold}`;
  if (exemption === EXPIRED && amtEliminateMarriagePenalty) return `AMT ${EXPIRED}, without the marriage penalty`;
  return `AMT ${exemption}`;
}

export const describePolicy = (policy: PolicyConfig) =>
  [
    describeSalt(policy),
    describeAmt(policy),
    `other 2017 tax cuts ${policy.otherTcjaProvisionsExtended === 'Current Law' ? 'expired' : 'extended'}`,
  ].join('; ');
