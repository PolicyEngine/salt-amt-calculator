'use client';

/**
 * Policy configuration input form component.
 */

import { Stack, Select, Checkbox, Text } from '@mantine/core';
import { putBaselineInAddress } from '@/householdAddress';
import { useStore } from '@/store';
import {
  SALT_CAP_OPTIONS,
  AMT_EXEMPTION_OPTIONS,
  AMT_PHASEOUT_OPTIONS,
  SALT_PHASEOUT_OPTIONS,
  OTHER_TCJA_OPTIONS,
  OPTION_LABELS,
  DEFAULT_POLICY,
  BaselineScenario,
} from '@/types';
import { colors, spacing, typography } from '@/designTokens';

const BASELINE_OPTIONS: { value: BaselineScenario; label: string }[] = [
  { value: 'Current Law', label: '2017 tax cuts expired' },
  { value: 'Current Policy', label: '2017 tax cuts extended' },
];

const choices = (options: readonly string[]) =>
  options.map((value) => ({ value, label: OPTION_LABELS[value] ?? value }));

export function PolicyConfigInputs() {
  const {
    policyConfig,
    baselineScenario,
    setPolicyConfig,
    setBaselineScenario,
  } = useStore();

  // Write the address at once: a later write could replace a link opened in between.
  const chooseBaseline = (baseline: BaselineScenario) => {
    setBaselineScenario(baseline);
    putBaselineInAddress(baseline);
  };

  const saltDisabled = policyConfig.saltRepealed;
  // Without a cap there is nothing to double, but the deduction can still phase out.
  const marriageBonusDisabled = saltDisabled || policyConfig.saltCap === 'Current Law (Uncapped)';
  const amtDisabled = policyConfig.amtRepealed;
  // We only have results without the marriage penalty for the amounts with the tax cuts expired.
  const marriagePenaltyDisabled =
    amtDisabled ||
    policyConfig.amtExemption !== DEFAULT_POLICY.amtExemption ||
    policyConfig.amtPhaseout !== DEFAULT_POLICY.amtPhaseout;

  return (
    <Stack gap={spacing.md}>
      <Text
        style={{
          fontSize: typography.fontSize.sm,
          fontWeight: typography.fontWeight.semibold,
          color: colors.text.secondary,
          textTransform: 'uppercase',
          letterSpacing: '0.05em',
        }}
      >
        Baseline scenario
      </Text>

      <Select
        label="Baseline"
        data={BASELINE_OPTIONS}
        value={baselineScenario}
        onChange={(value) => value && chooseBaseline(value as BaselineScenario)}
        searchable
      />

      <Text
        style={{
          fontSize: typography.fontSize.sm,
          fontWeight: typography.fontWeight.semibold,
          color: colors.text.secondary,
          textTransform: 'uppercase',
          letterSpacing: '0.05em',
          marginTop: spacing.md,
        }}
      >
        SALT reform options
      </Text>

      <Checkbox
        label="Repeal SALT deduction"
        checked={policyConfig.saltRepealed}
        onChange={(e) => setPolicyConfig({ saltRepealed: e.currentTarget.checked })}
      />

      <Select
        label="SALT cap"
        data={choices(SALT_CAP_OPTIONS)}
        value={policyConfig.saltCap}
        onChange={(value) => value && setPolicyConfig({ saltCap: value })}
        searchable
        disabled={saltDisabled}
      />

      <Checkbox
        label="SALT marriage bonus"
        checked={policyConfig.saltMarriageBonus && !marriageBonusDisabled}
        onChange={(e) => setPolicyConfig({ saltMarriageBonus: e.currentTarget.checked })}
        disabled={marriageBonusDisabled}
        description="Double the SALT cap for married filers"
      />

      <Select
        label="SALT phaseout"
        data={choices(SALT_PHASEOUT_OPTIONS)}
        value={saltDisabled ? 'None' : policyConfig.saltPhaseout}
        onChange={(value) => value && setPolicyConfig({ saltPhaseout: value })}
        searchable
        disabled={saltDisabled}
      />

      <Text
        style={{
          fontSize: typography.fontSize.sm,
          fontWeight: typography.fontWeight.semibold,
          color: colors.text.secondary,
          textTransform: 'uppercase',
          letterSpacing: '0.05em',
          marginTop: spacing.md,
        }}
      >
        AMT reform options
      </Text>

      <Checkbox
        label="Repeal AMT"
        checked={policyConfig.amtRepealed}
        onChange={(e) => setPolicyConfig({ amtRepealed: e.currentTarget.checked })}
      />

      <Select
        label="AMT exemption (2026 amounts)"
        data={choices(AMT_EXEMPTION_OPTIONS)}
        value={policyConfig.amtExemption}
        onChange={(value) => value && setPolicyConfig({ amtExemption: value })}
        searchable
        disabled={amtDisabled}
      />

      <Select
        label="AMT phaseout threshold (2026 amounts)"
        data={choices(AMT_PHASEOUT_OPTIONS)}
        value={policyConfig.amtPhaseout}
        onChange={(value) => value && setPolicyConfig({ amtPhaseout: value })}
        searchable
        disabled={amtDisabled}
      />

      <Checkbox
        label="Eliminate AMT marriage penalty"
        checked={policyConfig.amtEliminateMarriagePenalty && !marriagePenaltyDisabled}
        onChange={(e) => setPolicyConfig({ amtEliminateMarriagePenalty: e.currentTarget.checked })}
        disabled={marriagePenaltyDisabled}
        description="Set joint filers' AMT exemption and phaseout threshold to twice the single amounts. Only when both use the amounts with the 2017 tax cuts expired."
      />

      <Text
        style={{
          fontSize: typography.fontSize.sm,
          fontWeight: typography.fontWeight.semibold,
          color: colors.text.secondary,
          textTransform: 'uppercase',
          letterSpacing: '0.05em',
          marginTop: spacing.md,
        }}
      >
        General
      </Text>

      <Select
        label="Other 2017 tax cuts"
        data={choices(OTHER_TCJA_OPTIONS)}
        value={policyConfig.otherTcjaProvisionsExtended}
        onChange={(value) => value && setPolicyConfig({ otherTcjaProvisionsExtended: value })}
        description="Whether the 2017 tax cuts other than SALT and AMT are extended"
      />
    </Stack>
  );
}
