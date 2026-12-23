/**
 * The policy and the baseline in plain words, so the results say what they are for.
 */

import { DEFAULT_POLICY, type BaselineScenario, type PolicyConfig } from '@/types';

const SALT_CAPS: Record<string, string> = {
  'Current Policy ($10k)': '$10,000 SALT cap',
  '$15k': '$15,000 SALT cap',
  '$100k': '$100,000 SALT cap',
};

const CURRENT_LAW = 'as in current law';
const TAX_CUTS = 'as the 2017 tax cuts set it';

export const baselineName = (baseline: BaselineScenario) =>
  baseline === 'Current Law' ? 'current law' : 'current policy (the 2017 tax cuts extended)';

function describeSalt({ saltRepealed, saltCap, saltMarriageBonus, saltPhaseout }: PolicyConfig) {
  if (saltRepealed) return 'No SALT deduction';
  if (!SALT_CAPS[saltCap]) return 'No SALT cap';
  return [
    SALT_CAPS[saltCap],
    ...(saltMarriageBonus ? ['doubled for married couples'] : []),
    ...(saltPhaseout !== 'None' ? ['with the deduction phased out at higher incomes'] : []),
  ].join(', ');
}

function describeAmt({ amtRepealed, amtExemption, amtPhaseout, amtEliminateMarriagePenalty }: PolicyConfig) {
  if (amtRepealed) return 'no AMT';
  const exemption = amtExemption === DEFAULT_POLICY.amtExemption ? CURRENT_LAW : TAX_CUTS;
  const threshold = amtPhaseout === DEFAULT_POLICY.amtPhaseout ? CURRENT_LAW : TAX_CUTS;
  if (exemption !== threshold) return `AMT exemption ${exemption}, AMT phaseout threshold ${threshold}`;
  if (exemption === CURRENT_LAW && amtEliminateMarriagePenalty) return `AMT ${CURRENT_LAW}, without the marriage penalty`;
  return `AMT ${exemption}`;
}

export const describePolicy = (policy: PolicyConfig) =>
  [
    describeSalt(policy),
    describeAmt(policy),
    `other 2017 tax cuts ${policy.otherTcjaProvisionsExtended === 'Current Law' ? 'expired' : 'extended'}`,
  ].join('; ');
