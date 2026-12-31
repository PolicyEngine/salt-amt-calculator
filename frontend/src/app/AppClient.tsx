'use client';

import { Box, Button, Container, Grid, MantineProvider, Stack, Text, Title } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { theme } from '@/theme';
import { NationwideImpacts } from '@/components/NationwideImpacts';
import { NotesFooter } from '@/components/layout/NotesFooter';
import { PolicyConfigInputs } from '@/components/inputs/PolicyConfigInputs';
import { useUrlSync } from '@/hooks/useUrlSync';
import { colors, spacing } from '@/designTokens';

export default function App() {
  // On a small screen the policy options start closed, so the charts show.
  const [opened, { toggle }] = useDisclosure(false);

  useUrlSync();

  return (
    <MantineProvider theme={theme}>
      <Box style={{ backgroundColor: colors.background.secondary, color: colors.text.primary }}>
        <Container size="xl" py={spacing['3xl']}>
          <Title order={1}>SALTernative</Title>
          <Text c={colors.text.secondary}>Nationwide effects of SALT and AMT reforms</Text>

          <Grid gutter="xl" mt={spacing.xl}>
            <Grid.Col span={{ base: 12, md: 4, lg: 3 }}>
              <Button fullWidth variant="default" hiddenFrom="md" aria-expanded={opened} onClick={toggle}>
                {opened ? 'Hide policy options' : 'Change the policy'}
              </Button>
              <Box visibleFrom={opened ? undefined : 'md'} mt={{ base: 'md', md: 0 }}>
                <PolicyConfigInputs />
              </Box>
            </Grid.Col>
            <Grid.Col span={{ base: 12, md: 8, lg: 9 }}>
              <Stack gap={spacing['3xl']}>
                <NationwideImpacts />
                <NotesFooter />
              </Stack>
            </Grid.Col>
          </Grid>
        </Container>
      </Box>
    </MantineProvider>
  );
}
