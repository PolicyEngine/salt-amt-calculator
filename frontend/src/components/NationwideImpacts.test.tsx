import { act, render, screen } from '@testing-library/react';
import { MantineProvider } from '@mantine/core';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { YEARS } from '@/hooks/useNationwideImpacts';
import { useStore } from '@/store';
import { storedImpacts } from '@/test/storedImpacts';
import { NationwideImpacts, NOTE } from './NationwideImpacts';

const open = () => render(<MantineProvider><NationwideImpacts /></MantineProvider>);
const heading = (name: RegExp) => screen.findByRole('heading', { name });

beforeEach(() => {
  vi.stubGlobal('fetch', vi.fn(async (url: string) => {
    const year = Number(url.match(/impacts_(\d{4})\.json$/)?.[1]);
    return { ok: true, json: async () => storedImpacts[YEARS.indexOf(year)] };
  }));
});

afterEach(() => {
  act(() => useStore.getState().reset());
  vi.unstubAllGlobals();
});

it('says what current law means above the two charts', async () => {
  open();
  const budget = await heading(/reduce the deficit by \$1\.20 trillion from 2026 to 2035, compared with current law/);
  const incomes = await heading(/How incomes would change in 2026/);
  const note = screen.getByText(NOTE);
  expect(note.compareDocumentPosition(budget)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  expect(budget.compareDocumentPosition(incomes)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
});

it('follows the policy the visitor chooses', async () => {
  open();
  await heading(/\$1\.20 trillion/);
  act(() => useStore.getState().setPolicyConfig({ saltRepealed: true }));
  await heading(/reduce the deficit by \$1\.51 trillion/);
  act(() => useStore.getState().setPolicyConfig({ saltRepealed: false, amtRepealed: true, saltCap: 'Current Law (Uncapped)' }));
  await heading(/increase the deficit/);
  act(() => useStore.getState().setPolicyConfig({ amtRepealed: false }));
  expect(screen.getByText(/This policy is the same as current law/)).toBeInTheDocument();
  expect(screen.queryByRole('heading')).not.toBeInTheDocument();
});

it('says so when the results do not load', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => ({ ok: false, status: 404 })));
  open();
  expect(await screen.findByText(/The results didn't load/)).toBeInTheDocument();
  expect(screen.queryByRole('heading')).not.toBeInTheDocument();
});
