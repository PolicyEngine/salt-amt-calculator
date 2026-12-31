'use client';

/**
 * Notes footer with technical notes, documentation links and the funder.
 */

import { Accordion, Text, Stack, Anchor } from '@mantine/core';
import { colors, spacing, typography } from '@/designTokens';

export function NotesFooter() {
  return (
    <div>
      <Accordion
        variant="contained"
        styles={{
          label: { fontSize: typography.fontSize.sm, fontWeight: typography.fontWeight.medium },
          content: { padding: spacing.md },
        }}
      >
        <Accordion.Item value="notes">
          <Accordion.Control>Notes</Accordion.Control>
          <Accordion.Panel>
            <Stack gap={spacing.sm}>
              <Text size="sm" c={colors.text.secondary}>
                We calculated these results in spring 2025, from half of the households in PolicyEngine&apos;s
                Enhanced CPS for 2024. They don&apos;t include behavioral responses.
              </Text>
              <Text size="sm" c={colors.text.secondary}>
                We calculated 2026 separately from the later years, and the results differ slightly by direction:
                extending the 2017 tax cuts increases the ten-year deficit by $4.543 trillion, while letting them
                expire reduces it by $4.545 trillion. The two should match.
              </Text>
              <Text size="sm" c={colors.text.secondary}>
                The deficit and the average change per household count federal income tax only. The shares of
                people better and worse off count net income, after all the taxes and benefits we model.
              </Text>
              <Text size="sm" c={colors.text.secondary}>
                People are better or worse off if their household&apos;s net income changes by more than 0.05%.
                That threshold isn&apos;t exact for net incomes near or below $1, which count as $1. The shares are
                averages over the ten income groups, each with a tenth of people. The average changes by income
                leave out households with negative incomes.
              </Text>
              <Text size="sm" c={colors.text.secondary}>
                <Anchor
                  href="https://docs.google.com/document/d/1ATmkzrq8e5TS-p4JrIgyXovqFdHEHvnPtqpUC0z8GW0/preview"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: colors.primary[500] }}
                >
                  How we model SALT
                </Anchor>
                {' | '}
                <Anchor
                  href="https://docs.google.com/document/d/1uAwllrnbS7Labq7LvxSEjUdZESv0H5roDhmknldqIDA/preview"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: colors.primary[500] }}
                >
                  How we model AMT
                </Anchor>
              </Text>
            </Stack>
          </Accordion.Panel>
        </Accordion.Item>
      </Accordion>
      <Text
        style={{
          padding: spacing.lg,
          fontSize: typography.fontSize.sm,
          color: colors.text.secondary,
          textAlign: 'center',
        }}
      >
        This project was made possible with generous support from{' '}
        <Anchor
          href="https://arnoldventures.org"
          target="_blank"
          rel="noopener noreferrer"
          inherit
          style={{ color: colors.primary[500] }}
        >
          Arnold Ventures
        </Anchor>
      </Text>
    </div>
  );
}
