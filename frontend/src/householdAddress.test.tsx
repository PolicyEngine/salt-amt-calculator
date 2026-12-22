import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, expect, it, vi } from 'vitest';
import Page from '@/app/page';
import { setHouseholdParams } from './householdAddress';

vi.mock('@/app/AppClient', () => ({ default: () => null }));

const PATH = '/us/salternative';
const HOUSEHOLD = 'state=NY&income=77777&propertyTax=9000&married=true&children=2&slide=3&baseline=Current+Law';
const address = () => window.location.pathname + window.location.search + window.location.hash;
const open = (url: string) => window.history.replaceState(null, '', url);

/** Run the script the page really emits, before the app or Analytics starts. */
function runPageScript() {
  const page = new DOMParser().parseFromString(renderToStaticMarkup(<Page />), 'text/html');
  const scripts = page.querySelectorAll('script');
  expect(scripts).toHaveLength(1);
  window.eval(scripts[0].textContent!);
}

afterEach(() => {
  vi.restoreAllMocks();
  open('/');
});

it.each([
  ['an older link', `?${HOUSEHOLD}`, `#${HOUSEHOLD}`],
  [
    'an older link with campaign tags',
    `?${HOUSEHOLD}&utm_source=newsletter&gclid=abc`,
    `?utm_source=newsletter&gclid=abc#${HOUSEHOLD}`,
  ],
  ['an older embedded link', `?embedded=true&${HOUSEHOLD}`, `?embedded=true#${HOUSEHOLD}`],
  ['an older link to a section', `?${HOUSEHOLD}#questions`, `#${HOUSEHOLD}`],
  ['an older link with something else after the #', `?${HOUSEHOLD}#section=questions`, `#${HOUSEHOLD}`],
  ['a newer link', `#${HOUSEHOLD}`, `#${HOUSEHOLD}`],
  ['a newer link with an unknown tag', `?mc_cid=1#${HOUSEHOLD}`, `#${HOUSEHOLD}`],
  ['a page with no household', '', ''],
])('%s ends with its household only after the #', (_label, opened, expected) => {
  open(PATH + opened);
  runPageScript();
  expect(address()).toBe(PATH + expected);
});

it.each(HOUSEHOLD.split('&'))('counts a newer link with only %s as a household', (part) => {
  open(`${PATH}?${HOUSEHOLD}#${part}`);
  runPageScript();
  expect(address()).toBe(`${PATH}#${part}`);
});

it('never shows an older address to the copy Analytics made of replaceState', () => {
  open(`${PATH}?${HOUSEHOLD}`);
  const wrapped = vi.spyOn(window.history, 'replaceState');
  runPageScript();
  expect(address()).toBe(`${PATH}#${HOUSEHOLD}`);
  expect(wrapped).not.toHaveBeenCalled();
});

it('keeps campaign tags when the household changes or is not shared', () => {
  open(`${PATH}?utm_source=newsletter`);
  setHouseholdParams(HOUSEHOLD);
  expect(address()).toBe(`${PATH}?utm_source=newsletter#${HOUSEHOLD}`);
  setHouseholdParams('');
  expect(address()).toBe(`${PATH}?utm_source=newsletter`);
});

it('passes on the state Next keeps, so that its router leaves the address alone', () => {
  window.history.replaceState({ __NA: true }, '', PATH);
  setHouseholdParams(HOUSEHOLD);
  expect(address()).toBe(`${PATH}#${HOUSEHOLD}`);
  expect(window.history.state).toEqual({ __NA: true });
});
