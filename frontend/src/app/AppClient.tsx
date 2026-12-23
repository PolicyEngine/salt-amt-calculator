'use client';

import { MantineProvider, AppShell, Burger, Group, Text, ScrollArea } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { theme } from '@/theme';
import { NationwideImpacts } from '@/components/NationwideImpacts';
import { NotesFooter } from '@/components/layout/NotesFooter';
import { PolicyConfigInputs } from '@/components/inputs/PolicyConfigInputs';
import { useUrlSync } from '@/hooks/useUrlSync';
import { colors, spacing, typography } from '@/designTokens';

export default function App() {
  // The panel covers the whole page on a phone, so it starts closed there.
  const [mobileOpened, mobile] = useDisclosure(false);
  const [desktopOpened, desktop] = useDisclosure(true);

  useUrlSync();

  return (
    <MantineProvider theme={theme}>
      <AppShell
        header={{ height: 60 }}
        navbar={{
          width: 320,
          breakpoint: 'sm',
          collapsed: { mobile: !mobileOpened, desktop: !desktopOpened },
        }}
        padding="md"
      >
        <AppShell.Header>
          <Group h="100%" px="md">
            <Burger opened={mobileOpened} onClick={mobile.toggle} hiddenFrom="sm" size="sm" aria-label="Policy options" />
            <Burger opened={desktopOpened} onClick={desktop.toggle} visibleFrom="sm" size="sm" aria-label="Policy options" />
            <div>
              <Text
                style={{
                  fontSize: typography.fontSize.lg,
                  fontWeight: typography.fontWeight.bold,
                  color: colors.primary[600],
                  lineHeight: 1.2,
                }}
              >
                SALTernative
              </Text>
              <Text size="xs" c="dimmed">Nationwide effects of SALT and AMT reforms</Text>
            </div>
          </Group>
        </AppShell.Header>

        <AppShell.Navbar p="md">
          <AppShell.Section>
            <Text
              style={{
                fontSize: typography.fontSize.md,
                fontWeight: typography.fontWeight.semibold,
                color: colors.text.primary,
                marginBottom: spacing.sm,
              }}
            >
              Policy options
            </Text>
          </AppShell.Section>
          <AppShell.Section grow component={ScrollArea} scrollbarSize={8}>
            <PolicyConfigInputs />
          </AppShell.Section>
        </AppShell.Navbar>

        <AppShell.Main style={{ backgroundColor: colors.background.secondary }}>
          <NationwideImpacts />
          <NotesFooter />
        </AppShell.Main>
      </AppShell>
    </MantineProvider>
  );
}
