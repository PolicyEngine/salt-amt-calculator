import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { useStore } from '@/store';
import { useUrlSync } from './useUrlSync';

const FIRST = 'state=NY&income=77777&propertyTax=9000&married=true&children=2&slide=3&baseline=Current+Policy';
const SECOND = 'state=TX&income=55555&propertyTax=4000&married=false&children=1&slide=0&baseline=Current+Law';

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  useStore.getState().reset();
  window.history.replaceState(null, '', '/');
});

const finishTimers = () => act(() => vi.advanceTimersByTime(100));

/** Open a link in the same tab. */
const follow = (hash: string) =>
  act(() => {
    window.history.replaceState(null, '', hash);
    window.dispatchEvent(new Event('hashchange'));
  });

it.each(['?', '#'])('takes the household out of an older link that has it after the %s, and keeps the baseline', (mark) => {
  window.history.replaceState(null, '', `/${mark}${FIRST}`);
  renderHook(() => useUrlSync());
  expect(useStore.getState().baselineScenario).toBe('Current Policy');
  expect(window.location.search + window.location.hash).toBe('#baseline=Current+Policy');
  finishTimers();
  expect(window.location.hash).toBe('#baseline=Current+Policy');
  act(() => useStore.getState().setBaselineScenario('Current Law'));
  finishTimers();
  expect(window.location.hash).toBe('#baseline=Current+Law');
});

it('ignores a baseline it does not know', () => {
  window.history.replaceState(null, '', '/#baseline=Other');
  renderHook(() => useUrlSync());
  finishTimers();
  expect(useStore.getState().baselineScenario).toBe('Current Law');
  expect(window.location.hash).toBe('#baseline=Current+Law');
});

it('takes the baseline from a second older link in the same tab, and nothing else', () => {
  window.history.replaceState(null, '', `/#${FIRST}`);
  renderHook(() => useUrlSync());
  finishTimers();
  follow(`#${SECOND}`);
  expect(useStore.getState().baselineScenario).toBe('Current Law');
  expect(window.location.hash).toBe('#baseline=Current+Law');
  finishTimers();
  expect(window.location.hash).toBe('#baseline=Current+Law');
});

it('stays on a section that opens in the same tab', () => {
  renderHook(() => useUrlSync());
  finishTimers();
  follow('#questions');
  finishTimers();
  expect(window.location.hash).toBe('#questions');
});

it('sends an embedding page nothing', () => {
  const post = vi.fn();
  vi.spyOn(window, 'parent', 'get').mockReturnValue({ postMessage: post } as unknown as Window);
  window.history.replaceState(null, '', `/?embedded=true&${FIRST}`);
  renderHook(() => useUrlSync());
  finishTimers();
  expect(window.location.search).toBe('?embedded=true');
  expect(post).not.toHaveBeenCalled();
});
