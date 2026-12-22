import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { useStore } from '@/store';
import { useUrlSync } from './useUrlSync';

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  useStore.getState().reset();
  window.history.replaceState(null, '', '/');
});

it.each(['?', '#'])('reads a link with its household after the %s, and writes it after the #', (mark) => {
  window.history.replaceState(null, '', `/${mark}state=NY&income=77777&propertyTax=9000&married=true&children=2&slide=3&baseline=Current+Policy`);
  renderHook(() => useUrlSync());
  expect(useStore.getState()).toMatchObject({
    household: { stateCode: 'NY', employmentIncome: 77777, realEstateTaxes: 9000, isMarried: true, numChildren: 2 },
    slideIndex: 3,
    baselineScenario: 'Current Policy',
  });
  act(() => useStore.getState().setHousehold({ employmentIncome: 88888 }));
  act(() => vi.advanceTimersByTime(100));
  expect(window.location.search).toBe('');
  expect(new URLSearchParams(window.location.hash.slice(1)).get('income')).toBe('88888');
});

it('still tells an embedding page about changes, and still follows its slide', () => {
  const post = vi.fn();
  vi.spyOn(window, 'parent', 'get').mockReturnValue({ postMessage: post } as unknown as Window);
  window.history.replaceState(null, '', '/?embedded=true');
  renderHook(() => useUrlSync());
  act(() => vi.advanceTimersByTime(100));
  expect(window.location.search).toBe('?embedded=true');
  expect(post).toHaveBeenLastCalledWith(
    { type: 'urlUpdate', params: window.location.hash.slice(1) }, '*');
  act(() => window.dispatchEvent(new MessageEvent('message', { data: { type: 'setParams', params: 'slide=5' } })));
  expect(useStore.getState().slideIndex).toBe(5);
});
