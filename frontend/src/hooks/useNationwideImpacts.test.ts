import { expect, it } from 'vitest';
import { storedImpacts } from '@/test/storedImpacts';
import {
  AMT_EXEMPTION_OPTIONS,
  AMT_PHASEOUT_OPTIONS,
  DEFAULT_POLICY,
  OTHER_TCJA_OPTIONS,
  SALT_CAP_OPTIONS,
  SALT_PHASEOUT_OPTIONS,
  type BaselineScenario,
  type PolicyConfig,
} from '@/types';
import { selectImpacts, YEARS } from './useNationwideImpacts';

const BASELINES: BaselineScenario[] = ['Current Law', 'Current Policy'];
const [LAW_EXEMPTION, POLICY_EXEMPTION] = AMT_EXEMPTION_OPTIONS;
const [LAW_PHASEOUT, POLICY_PHASEOUT] = AMT_PHASEOUT_OPTIONS;

const CURRENT_LAW: PolicyConfig = { ...DEFAULT_POLICY, saltCap: 'Current Law (Uncapped)' };
const CURRENT_POLICY: PolicyConfig = {
  ...DEFAULT_POLICY,
  amtExemption: POLICY_EXEMPTION,
  amtPhaseout: POLICY_PHASEOUT,
  otherTcjaProvisionsExtended: 'Current Policy (Extended)',
};

const billions = (policy: PolicyConfig, baseline: BaselineScenario = 'Current Law') =>
  selectImpacts(storedImpacts, policy, baseline).map(({ totalChange }) => totalChange / 1e9);
const total = (values: number[]) => values.reduce((sum, value) => sum + value, 0);

/** Every combination of options in the panel. */
function everyPolicy(): PolicyConfig[] {
  let policies: PolicyConfig[] = [DEFAULT_POLICY];
  const vary = <K extends keyof PolicyConfig>(key: K, values: readonly PolicyConfig[K][]) => {
    policies = policies.flatMap((policy) => values.map((value) => ({ ...policy, [key]: value })));
  };
  vary('saltRepealed', [false, true]);
  vary('saltCap', SALT_CAP_OPTIONS);
  vary('saltMarriageBonus', [false, true]);
  vary('saltPhaseout', SALT_PHASEOUT_OPTIONS);
  vary('amtRepealed', [false, true]);
  vary('amtExemption', AMT_EXEMPTION_OPTIONS);
  vary('amtPhaseout', AMT_PHASEOUT_OPTIONS);
  vary('amtEliminateMarriagePenalty', [false, true]);
  vary('otherTcjaProvisionsExtended', OTHER_TCJA_OPTIONS);
  return policies;
}

it('has a result for every year, whatever the visitor chooses', () => {
  for (const policy of everyPolicy()) {
    for (const baseline of BASELINES) {
      const impacts = selectImpacts(storedImpacts, policy, baseline);
      expect(impacts.map(({ year }) => year)).toEqual(YEARS);
      expect(impacts.every(({ totalChange }) => Number.isFinite(totalChange))).toBe(true);
      const { percentBetterOff, percentWorseOff, incomeGroups } = impacts[0];
      const shown = [percentBetterOff, percentWorseOff, ...incomeGroups.map(({ change }) => change)];
      expect(shown.every(Number.isFinite)).toBe(true);
    }
  }
});

it('adds up all ten years, not only the first', () => {
  const repeal = billions({ ...CURRENT_LAW, saltRepealed: true });
  expect(repeal[0]).toBeCloseTo(123.8, 1);
  expect(total(repeal)).toBeCloseTo(1511.2, 1);
  expect(total(billions(DEFAULT_POLICY))).toBeCloseTo(1201.3, 1);
});

it('shows no change when the policy is the baseline', () => {
  expect(billions(CURRENT_LAW)).toEqual(YEARS.map(() => 0));
  expect(billions(CURRENT_POLICY, 'Current Policy')).toEqual(YEARS.map(() => 0));
});

it.each([
  // Current law's lower exemption, with current policy's higher phaseout threshold.
  [LAW_EXEMPTION, POLICY_PHASEOUT, 'tcja_ex_pre_tcja_po'],
  [POLICY_EXEMPTION, LAW_PHASEOUT, 'pre_tcja_ex_tcja_po'],
])('uses the result with AMT exemption %s and phaseout %s', (amtExemption, amtPhaseout, name) => {
  const policy = { ...CURRENT_LAW, amtExemption, amtPhaseout };
  const record = storedImpacts[0].find(
    ({ reform }) =>
      reform === `salt_uncapped_amt_${name}_behavioral_responses_no_other_tcja_provisions_extended_no_vs_current_law`
  );
  expect(billions(policy)[0]).toBe(Number(record?.total_income_change) / 1e9);
  // The box for the marriage penalty changes nothing here, as the panel says.
  expect(billions({ ...policy, amtEliminateMarriagePenalty: true })).toEqual(billions(policy));
});

it('names the income groups from the lowest tenth to the highest', () => {
  const [first] = selectImpacts(storedImpacts, { ...CURRENT_LAW, amtRepealed: true }, 'Current Law');
  expect(first.incomeGroups).toHaveLength(10);
  expect(first.incomeGroups[0].group).toBe('Bottom 10%');
  // Repealing the AMT helps the highest incomes most.
  const most = first.incomeGroups.reduce((a, b) => (b.change > a.change ? b : a));
  expect(most.group).toBe('Top 10%');
});

it('refuses a policy with a year missing instead of leaving it out of the total', () => {
  const records = [...storedImpacts.slice(0, -1), []];
  expect(() => selectImpacts(records, DEFAULT_POLICY, 'Current Law')).toThrow('No result');
});
