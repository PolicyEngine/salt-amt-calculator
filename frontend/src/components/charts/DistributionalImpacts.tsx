'use client';

import { Box, Text, Stack, Card, SimpleGrid } from '@mantine/core';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { colors, spacing, typography } from '@/designTokens';
import type { BaselineScenario, IncomeImpact } from '@/types';
import { baselineName } from '@/utils/describePolicy';
import { ChartTable } from './ChartTable';

/** Dark enough to read as text on white. */
const GAIN = colors.primary[600];

const FONT = { fontFamily: 'Inter, sans-serif', fontSize: 12 };

const currency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

/** Whole dollars. A small loss is $0, not -$0. */
export const dollars = (value: number) => currency.format(Math.round(value) || 0);

const percent = (value: number) => `${value.toFixed(1)}%`;

interface DistributionalImpactsProps {
  year: number;
  incomes: IncomeImpact;
  baselineScenario: BaselineScenario;
}

export function DistributionalImpacts({ year, incomes, baselineScenario }: DistributionalImpactsProps) {
  const { percentBetterOff, percentWorseOff, incomeGroups } = incomes;
  const chartName = `Average change per household in ${year}, by household income`;
  const cards = [
    { label: 'People better off', value: percent(percentBetterOff), color: GAIN },
    { label: 'People worse off', value: percent(percentWorseOff), color: colors.error },
  ];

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
        How incomes would change in {year}, compared with {baselineName(baselineScenario)}
      </Text>

      <SimpleGrid cols={2} spacing="md">
        {cards.map(({ label, value, color }) => (
          <Card key={label} style={{ padding: spacing.md, textAlign: 'center' }}>
            <Text style={{ fontSize: typography.fontSize.sm, color: colors.text.secondary }}>{label}</Text>
            <Text style={{ fontSize: typography.fontSize['2xl'], fontWeight: typography.fontWeight.bold, color }}>
              {value}
            </Text>
          </Card>
        ))}
      </SimpleGrid>

      <Box style={{ width: '100%', minHeight: '400px' }}>
        <ResponsiveContainer width="100%" height={400}>
          <BarChart aria-label={chartName} data={incomeGroups} margin={{ top: 20, right: 20, left: 20, bottom: 60 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.1)" />
            <XAxis
              dataKey="group"
              angle={-45}
              textAnchor="end"
              interval={0}
              label={{ value: 'Income, lowest to highest', position: 'insideBottom', offset: -50, style: FONT }}
              style={FONT}
            />
            <YAxis
              tickFormatter={dollars}
              label={{ value: 'Average change per household', angle: -90, position: 'insideLeft', dx: -10, style: { ...FONT, textAnchor: 'middle' } }}
              style={FONT}
            />
            <Tooltip
              formatter={(value) => [dollars(Number(value)), 'Average change per household']}
              contentStyle={{ fontFamily: 'Inter, sans-serif', whiteSpace: 'normal' }}
              wrapperStyle={{ maxWidth: 200 }}
            />
            <Bar dataKey="change" isAnimationActive={false}>
              {incomeGroups.map(({ group, change }) => (
                <Cell key={group} fill={change >= 0 ? GAIN : colors.error} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
        <ChartTable
          caption={chartName}
          columns={['Income group', 'Average change per household']}
          rows={incomeGroups.map(({ group, change }) => [group, dollars(change)])}
        />
      </Box>
    </Stack>
  );
}
