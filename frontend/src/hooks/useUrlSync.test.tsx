import { act, renderHook } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { useStore } from '@/store';
import { useUrlSync } from './useUrlSync';

const ANSWERS = 'state=NY&income=77777&propertyTax=9000&married=true&children=2&slide=3';
const EXTENDED = '#baseline=Current+Policy';

afterEach(() => {
  vi.restoreAllMocks();
  useStore.getState().reset();
  window.history.replaceState(null, '', '/');
});

const baseline = () => useStore.getState().baselineScenario;

/** Open the page at an address. */
const load = (address: string) => {
  window.history.replaceState(null, '', address);
  renderHook(() => useUrlSync());
};

/** Open a link in the same tab, or go Back to one. */
const follow = (hash: string) =>
  act(() => {
    window.history.replaceState(null, '', `/${hash}`);
    window.dispatchEvent(new Event('hashchange'));
  });

it.each(['?', '#'])('takes the household out of an older link that has it after the %s, and keeps the baseline', (mark) => {
  load(`/${mark}${ANSWERS}&baseline=Current+Policy`);
  expect(baseline()).toBe('Current Policy');
  expect(window.location.search + window.location.hash).toBe(EXTENDED);
});

it('ignores a baseline it does not know', () => {
  load('/#baseline=Other');
  expect(baseline()).toBe('Current Law');
  expect(window.location.hash).toBe('');
});

it.each([
  ['an older link with a baseline', `#${ANSWERS}&baseline=Current+Law`, '#baseline=Current+Law'],
  ['an older link without one', `#${ANSWERS}`, ''],
  ['an older link with an unknown one', `#${ANSWERS}&baseline=Other`, ''],
  ['the address without one, on Back', '', ''],
])('shows in the same tab what a new tab would for %s', (_label, link, address) => {
  load(`/${EXTENDED}`);
  expect(baseline()).toBe('Current Policy');
  follow(link);
  expect(baseline()).toBe('Current Law');
  expect(window.location.hash).toBe(address);
  follow(EXTENDED);
  expect(baseline()).toBe('Current Policy');
});

it('keeps the baseline and the address for a section that opens in the same tab', () => {
  load(`/${EXTENDED}`);
  follow('#questions');
  expect(baseline()).toBe('Current Policy');
  expect(window.location.hash).toBe('#questions');
});

it('sends an embedding page nothing', () => {
  const post = vi.fn();
  vi.spyOn(window, 'parent', 'get').mockReturnValue({ postMessage: post } as unknown as Window);
  load(`/?embedded=true&${ANSWERS}`);
  expect(window.location.search).toBe('?embedded=true');
  expect(post).not.toHaveBeenCalled();
});
