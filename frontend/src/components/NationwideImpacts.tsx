'use client';

import { Alert, Loader, Stack, Text } from '@mantine/core';
import { BudgetaryImpacts } from '@/components/charts/BudgetaryImpacts';
import { DistributionalImpacts } from '@/components/charts/DistributionalImpacts';
import { colors, spacing, typography } from '@/designTokens';
import { useNationwideImpacts } from '@/hooks/useNationwideImpacts';
import { useStore } from '@/store';
import { baselineName, describePolicy } from '@/utils/describePolicy';

export const NOTE =
  'This tool was built in 2025, before that year\'s tax law passed. Here, "current law" means the 2017 tax cuts expired after 2025, which didn\'t happen.';

export function NationwideImpacts() {
  const { policyConfig, baselineScenario } = useStore();
  const { impacts, error } = useNationwideImpacts(policyConfig, baselineScenario);
  const message = { color: colors.text.secondary, fontSize: typography.fontSize.md };

  return (
    <Stack gap={spacing.xl}>
      <Alert color="yellow" variant="light">
        <Text style={{ fontSize: typography.fontSize.md, color: colors.text.primary }}>{NOTE}</Text>
      </Alert>

      <Text style={message}>
        <b>Policy:</b> {describePolicy(policyConfig)}.
      </Text>

      {error && <Text role="alert" style={message}>The results didn&apos;t load. Reload the page to try again.</Text>}
      {!error && !impacts && <Loader aria-label="Loading results" color={colors.primary[500]} />}
      {impacts && impacts.every((impact) => impact.totalChange === 0) && (
        <Text style={message}>
          This policy is the same as {baselineName(baselineScenario)}. Choose a different one in the policy options.
        </Text>
      )}
      {impacts && impacts.some((impact) => impact.totalChange !== 0) && (
        <>
          <BudgetaryImpacts impacts={impacts} baselineScenario={baselineScenario} />
          <DistributionalImpacts impact={impacts[0]} baselineScenario={baselineScenario} />
        </>
      )}
    </Stack>
  );
}
