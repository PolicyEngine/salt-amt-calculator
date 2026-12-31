'use client';

import { Box, Text, Stack } from '@mantine/core';
import { useMediaQuery } from '@mantine/hooks';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LabelList,
} from 'recharts';
import { colors, spacing, typography } from '@/designTokens';
import type { BaselineScenario, YearImpact } from '@/types';
import { baselineName } from '@/utils/describePolicy';
import { ChartTable } from './ChartTable';

const FONT = { fontFamily: 'Inter, sans-serif', fontSize: 12 };

/** A dollar amount in billions, such as -$376B, or $0.25B when it is small. */
export const billions = (dollars: number) => {
  const exact = Math.abs(dollars) / 1e9;
  const amount = exact < 10 ? Math.round(exact * 100) / 100 : Math.round(exact);
  return `${dollars < 0 && amount > 0 ? '-' : ''}$${amount.toLocaleString('en-US')}B`;
};

/** A ten-year total, such as $1.20 trillion or $471 billion. */
export const totalAmount = (dollars: number) =>
  Math.abs(dollars) < 1e12
    ? `$${Math.round(Math.abs(dollars) / 1e9)} billion`
    : `$${(Math.abs(dollars) / 1e12).toFixed(2)} trillion`;

interface BudgetaryImpactsProps {
  /** One for each year of the budget window. */
  impacts: YearImpact[];
  baselineScenario: BaselineScenario;
}

export function BudgetaryImpacts({ impacts, baselineScenario }: BudgetaryImpactsProps) {
  // On a phone the bars are too narrow for their labels.
  const showLabels = useMediaQuery('(min-width: 48em)');
  const total = impacts.reduce((sum, impact) => sum + impact.totalChange, 0);
  const data = impacts.map(({ year, totalChange }) => ({ year, totalChange, label: billions(totalChange) }));

  return (
    <Stack gap={spacing.md}>
      <Text
        component="h2"
        style={{
          fontSize: typography.fontSize.xl,
          fontWeight: typography.fontWeight.semibold,
          color: colors.text.primary,
        }}
      >
        This policy would {total > 0 ? 'reduce' : 'increase'} the deficit by{' '}
        <span style={{ color: colors.primary[500], fontWeight: typography.fontWeight.bold }}>
          {totalAmount(total)}
        </span>{' '}
        from {impacts[0].year} to {impacts[impacts.length - 1].year}, compared with {baselineName(baselineScenario)}
      </Text>

      <Box style={{ width: '100%', minHeight: '400px' }}>
        <ResponsiveContainer width="100%" height={400}>
          <BarChart aria-label="Change in federal revenue by year" data={data} margin={{ top: 30, right: 20, left: 20, bottom: 20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.1)" />
            <XAxis dataKey="year" style={FONT} />
            <YAxis
              tickFormatter={billions}
              label={{ value: 'Change in federal revenue', angle: -90, position: 'insideLeft', dx: -10, style: { ...FONT, textAnchor: 'middle' } }}
              style={FONT}
            />
            <Tooltip
              formatter={(value) => [billions(Number(value)), 'Change in federal revenue']}
              contentStyle={{ fontFamily: 'Inter, sans-serif', whiteSpace: 'normal' }}
              wrapperStyle={{ maxWidth: 200 }}
            />
            <Bar dataKey="totalChange" fill={colors.primary[500]} isAnimationActive={false}>
              {showLabels && <LabelList dataKey="label" position="top" style={FONT} />}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
        <ChartTable
          caption="Change in federal revenue by year"
          columns={['Year', 'Change in federal revenue']}
          rows={data.map(({ year, label }) => [year, label])}
        />
      </Box>
    </Stack>
  );
}
