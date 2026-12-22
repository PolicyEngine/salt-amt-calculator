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
  vi.unstubAllGlobals();
  useStore.getState().reset();
  window.history.replaceState(null, '', '/');
});

const household = () => new URLSearchParams(window.location.hash.slice(1));
const finishTimers = () => act(() => vi.advanceTimersByTime(100));

/** Count reloads, which the test page can't do. */
function watchReloads() {
  const { location } = window;
  const reload = vi.fn();
  vi.stubGlobal('location', {
    reload,
    get pathname() { return location.pathname; },
    get search() { return location.search; },
    get hash() { return location.hash; },
    set hash(value) { location.hash = value; },
  });
  vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined);
  return reload;
}

it.each(['?', '#'])('reads a link with its household after the %s, and writes it after the #', (mark) => {
  window.history.replaceState(null, '', `/${mark}${FIRST}`);
  renderHook(() => useUrlSync());
  expect(useStore.getState()).toMatchObject({
    household: { stateCode: 'NY', employmentIncome: 77777, realEstateTaxes: 9000, isMarried: true, numChildren: 2 },
    slideIndex: 3,
    baselineScenario: 'Current Policy',
  });
  finishTimers();
  expect(window.location.hash).toBe(`#${FIRST}`);
  act(() => useStore.getState().setHousehold({ employmentIncome: 88888 }));
  finishTimers();
  expect(window.location.search).toBe('');
  expect(household().get('income')).toBe('88888');
});

it('opens a second household link in the same tab, even with a change still to write', () => {
  const reload = watchReloads();
  window.history.replaceState(null, '', `/#${FIRST}`);
  const page = renderHook(() => useUrlSync());
  finishTimers();
  act(() => useStore.getState().setHousehold({ employmentIncome: 88888 }));
  window.location.hash = SECOND;
  // The change can be written before the page hears about the link, or after.
  page.result.current.syncToUrl();
  expect(window.location.hash).toBe(`#${SECOND}`);
  finishTimers();
  expect(window.location.hash).toBe(`#${SECOND}`);
  expect(reload).toHaveBeenCalledTimes(1);

  // What the reloaded page does.
  page.unmount();
  useStore.getState().reset();
  renderHook(() => useUrlSync());
  finishTimers();
  expect(useStore.getState().household).toMatchObject({ stateCode: 'TX', employmentIncome: 55555 });
  expect(window.location.hash).toBe(`#${SECOND}`);
  expect(reload).toHaveBeenCalledTimes(1);
});

it.each(['questions', 'section=questions'])('stays on the page for a link to #%s and back', (section) => {
  const reload = watchReloads();
  window.history.replaceState(null, '', `/#${FIRST}`);
  renderHook(() => useUrlSync());
  finishTimers();
  for (const hash of [section, FIRST, section]) {
    window.location.hash = hash;
    finishTimers();
    expect(window.location.hash).toBe(`#${hash}`);
  }
  act(() => useStore.getState().setHousehold({ employmentIncome: 88888 }));
  finishTimers();
  expect(household().get('income')).toBe('88888');
  expect(reload).not.toHaveBeenCalled();
});

it('still tells an embedding page about changes, and still follows its slide', () => {
  const post = vi.fn();
  vi.spyOn(window, 'parent', 'get').mockReturnValue({ postMessage: post } as unknown as Window);
  window.history.replaceState(null, '', `/?embedded=true&${FIRST}`);
  renderHook(() => useUrlSync());
  finishTimers();
  expect(window.location.search).toBe('?embedded=true');
  expect(post).toHaveBeenLastCalledWith({ type: 'urlUpdate', params: FIRST }, '*');
  act(() => window.dispatchEvent(new MessageEvent('message', { data: { type: 'setParams', params: 'slide=5' } })));
  expect(useStore.getState().slideIndex).toBe(5);
});
