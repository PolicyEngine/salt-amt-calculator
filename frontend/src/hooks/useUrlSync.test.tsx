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

it.each(['?', '#'])('takes the household out of an older link that has it after the %s, and keeps the baseline', (mark) => {
  window.history.replaceState(null, '', `/${mark}${FIRST}`);
  renderHook(() => useUrlSync());
  expect(useStore.getState().baselineScenario).toBe('Current Policy');
  finishTimers();
  expect(window.location.search).toBe('');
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

it('opens a second older link in the same tab, even with a change still to write', () => {
  const reload = watchReloads();
  window.history.replaceState(null, '', `/#${FIRST}`);
  const page = renderHook(() => useUrlSync());
  finishTimers();
  act(() => useStore.getState().setBaselineScenario('Current Law'));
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
  expect(window.location.hash).toBe('#baseline=Current+Law');
  expect(reload).toHaveBeenCalledTimes(1);
});

it.each(['questions', 'section=questions'])('stays on the page for a link to #%s and back', (section) => {
  const reload = watchReloads();
  window.history.replaceState(null, '', '/#baseline=Current+Policy');
  renderHook(() => useUrlSync());
  finishTimers();
  for (const hash of [section, 'baseline=Current+Policy', section]) {
    window.location.hash = hash;
    finishTimers();
    expect(window.location.hash).toBe(`#${hash}`);
  }
  expect(reload).not.toHaveBeenCalled();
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
