import { act, render, screen, within } from '@testing-library/react';
import { MantineProvider } from '@mantine/core';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { YEARS } from '@/hooks/useNationwideImpacts';
import { useStore } from '@/store';
import { storedImpacts } from '@/test/storedImpacts';
import { billions, totalAmount } from './charts/BudgetaryImpacts';
import { dollars } from './charts/DistributionalImpacts';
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

it('says what the results compare above the two charts', async () => {
  open();
  const budget = await heading(/reduce the deficit by \$1\.20 trillion from 2026 to 2035, compared with letting the 2017 tax cuts expire/);
  const incomes = await heading(/How incomes would change in 2026/);
  const note = screen.getByText(NOTE);
  expect(note.compareDocumentPosition(budget)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  expect(budget.compareDocumentPosition(incomes)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
});

it('follows the policy the visitor chooses', async () => {
  open();
  await heading(/\$1\.20 trillion/);
  expect(screen.getByText(/\$10,000 SALT cap; AMT as before the 2017 tax cuts; other 2017 tax cuts expired\./)).toBeInTheDocument();
  act(() => useStore.getState().setPolicyConfig({ saltRepealed: true }));
  await heading(/reduce the deficit by \$1\.51 trillion/);
  expect(screen.getByText(/No SALT deduction; AMT as before the 2017 tax cuts/)).toBeInTheDocument();
  act(() => useStore.getState().setPolicyConfig({ saltRepealed: false, amtRepealed: true, saltCap: 'Current Law (Uncapped)' }));
  await heading(/increase the deficit by \$768 billion/);
  act(() => useStore.getState().setPolicyConfig({ amtRepealed: false }));
  expect(screen.getByText(/This policy is the same as letting the 2017 tax cuts expire/)).toBeInTheDocument();
  expect(screen.queryByRole('heading')).not.toBeInTheDocument();
});

it('says what the other baseline means', async () => {
  open();
  act(() => useStore.getState().setBaselineScenario('Current Policy'));
  await heading(/deficit by \$5\.74 trillion from 2026 to 2035, compared with extending the 2017 tax cuts/);
  await heading(/in 2026, compared with extending the 2017 tax cuts/);
});

it('writes amounts of every size', () => {
  expect([0, 0.25e9, -0.5e9, 1e9, 94.9e9, -375.7e9, -0.001e9].map(billions)).toEqual([
    '$0B', '$0.25B', '-$0.5B', '$1B', '$95B', '-$376B', '$0B',
  ]);
  expect([1.2013e12, -768.16e9, 6e9].map(totalAmount)).toEqual(['$1.20 trillion', '$768 billion', '$6 billion']);
  expect([-0.4, 0.4, -1514.6].map(dollars)).toEqual(['$0', '$0', '-$1,515']);
});

it('says so when the results do not load', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => ({ ok: false, status: 404 })));
  open();
  expect(await screen.findByText(/The results didn't load/)).toBeInTheDocument();
  expect(screen.queryByRole('heading')).not.toBeInTheDocument();
});

it('says so when a year has no results for the policy', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, json: async () => [] })));
  open();
  expect(await screen.findByText(/The results didn't load/)).toBeInTheDocument();
  expect(screen.queryByRole('heading')).not.toBeInTheDocument();
});

it('gives screen readers both charts as tables', async () => {
  open();
  const years = await screen.findByRole('table', { name: 'Change in federal revenue by year' });
  expect(within(years).getAllByRole('row')).toHaveLength(11);
  const groups = screen.getByRole('table', { name: 'Average change per household in 2026, by household income' });
  expect(within(groups).getByRole('row', { name: /^Top 10% -\$/ })).toBeInTheDocument();
  expect(within(groups).getAllByRole('row')).toHaveLength(11);
});
