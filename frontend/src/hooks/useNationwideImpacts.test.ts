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
import { getReformName } from '@/utils/getReformName';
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
      expect(impacts.map(({ incomes }) => incomes?.incomeGroups.length)).toEqual([10, ...Array(9).fill(undefined)]);
    }
  }
});

it.each([
  ['Current Policy ($10k)', false, false, 'tcja_base'],
  ['Current Policy ($10k)', false, true, 'tcja_base_with_phaseout'],
  ['Current Policy ($10k)', true, false, 'tcja_base_with_married_bonus'],
  ['Current Policy ($10k)', true, true, 'tcja_married_bonus_and_phase_out'],
  ['$15k', false, false, '15_k_without_phaseout'],
  ['$15k', false, true, '15_k_with_phaseout'],
  ['$15k', true, false, '15_30_k_without_phaseout'],
  ['$15k', true, true, '15_30_k_with_phaseout'],
  ['$100k', false, false, '100k_without_phaseout'],
  ['$100k', false, true, '100k_with_phaseout'],
  ['$100k', true, false, '100_200k_without_phaseout'],
  ['$100k', true, true, '100_200k_with_phaseout'],
  ['Current Law (Uncapped)', false, false, 'uncapped'],
  ['Current Law (Uncapped)', false, true, 'uncapped_with_phaseout'],
  // There is no cap to double.
  ['Current Law (Uncapped)', true, true, 'uncapped_with_phaseout'],
])('for a cap of %s, doubled %s, phased out %s, uses the result %s', (saltCap, saltMarriageBonus, phasedOut, name) => {
  const policy = { ...DEFAULT_POLICY, saltCap, saltMarriageBonus, saltPhaseout: SALT_PHASEOUT_OPTIONS[phasedOut ? 1 : 0] };
  const rest = 'amt_tcja_both_behavioral_responses_no_other_tcja_provisions_extended_no';
  expect(getReformName(policy, 'Current Law', 2026)).toBe(`salt_${name}_${rest}_vs_current_law`);
  expect(getReformName(policy, 'Current Policy', 2035)).toBe(`salt_${name}_${rest}_year_2035_vs_current_policy`);
});

it('phases out the deduction without a cap', () => {
  const policy = { ...CURRENT_LAW, saltPhaseout: SALT_PHASEOUT_OPTIONS[1] };
  expect(total(billions(policy))).toBeCloseTo(883.0, 1);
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
  const groups = first.incomes!.incomeGroups;
  // Repealing the AMT helps the highest incomes most.
  const most = groups.reduce((a, b) => (b.change > a.change ? b : a));
  expect(most.group).toBe('Top 10%');

  // Give each column its own number, so that no two can change places.
  const columns = ['10_20', '20_30', '30_40', '40_50', '50_60', '60_70', '70_80', '80_90', '90_100', '100_110'];
  const numbered = Object.fromEntries(columns.map((column, i) => [`avg_income_change_p${column}`, String(i + 1)]));
  const records = storedImpacts.map((year) => year.map((record) => ({ ...record, ...numbered })));
  expect(selectImpacts(records, DEFAULT_POLICY, 'Current Law')[0].incomes!.incomeGroups).toEqual([
    { group: 'Bottom 10%', change: 1 },
    { group: '10-20%', change: 2 },
    { group: '20-30%', change: 3 },
    { group: '30-40%', change: 4 },
    { group: '40-50%', change: 5 },
    { group: '50-60%', change: 6 },
    { group: '60-70%', change: 7 },
    { group: '70-80%', change: 8 },
    { group: '80-90%', change: 9 },
    { group: 'Top 10%', change: 10 },
  ]);
});

it('refuses a policy with a year missing instead of leaving it out of the total', () => {
  const records = [...storedImpacts.slice(0, -1), []];
  expect(() => selectImpacts(records, DEFAULT_POLICY, 'Current Law')).toThrow('No result');
});

it.each([
  ['total_income_change', 9],
  ['total_income_change', 0],
  ['percent_better_off', 0],
  ['avg_income_change_p100_110', 0],
])('refuses an empty or unreadable %s in year %i instead of showing zero', (column, broken) => {
  for (const value of ['', ' ', 'n/a', undefined, true, [5]]) {
    const records = storedImpacts.map((year, i) =>
      i === broken ? year.map((record) => ({ ...record, [column]: value as unknown as string })) : year
    );
    expect(() => selectImpacts(records, DEFAULT_POLICY, 'Current Law')).toThrow(`No ${column}`);
  }
});

it.each(['-1', '101'])('refuses a share of %s percent', (share) => {
  const records = storedImpacts.map((year) => year.map((record) => ({ ...record, percent_worse_off: share })));
  expect(() => selectImpacts(records, DEFAULT_POLICY, 'Current Law')).toThrow('No percent_worse_off');
});
