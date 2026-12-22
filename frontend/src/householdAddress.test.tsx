import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, expect, it, vi } from 'vitest';
import Page from '@/app/page';
import { reloadOnHouseholdLink, setHouseholdParams } from './householdAddress';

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
  ...['gbraid', 'wbraid', 'dclid', 'fbclid', '_gl'].map((tag) => [
    `an older link with ${tag}`,
    `?${HOUSEHOLD}&${tag}=abc`,
    `?${tag}=abc#${HOUSEHOLD}`,
  ]),
  ['an older embedded link', `?embedded=true&${HOUSEHOLD}`, `?embedded=true#${HOUSEHOLD}`],
  ['an older link to a section', `?${HOUSEHOLD}#questions`, `#${HOUSEHOLD}`],
  ['an older link with something else after the #', `?${HOUSEHOLD}#section=questions`, `#${HOUSEHOLD}`],
  ['a newer link', `#${HOUSEHOLD}`, `#${HOUSEHOLD}`],
  ['a newer link with an unknown tag', `?mc_cid=1#${HOUSEHOLD}`, `#${HOUSEHOLD}`],
  ['a page with no household', '', ''],
  ['a section with no household', '#questions', '#questions'],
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

it('writes the address past the copy Next made of replaceState, which writes it again later', () => {
  window.history.replaceState({ __NA: true }, '', PATH);
  const wrapped = vi.spyOn(window.history, 'replaceState');
  setHouseholdParams(HOUSEHOLD);
  expect(address()).toBe(`${PATH}#${HOUSEHOLD}`);
  expect(wrapped).not.toHaveBeenCalled();
  expect(window.history.state).toEqual({ __NA: true });
});

it('goes to the top, then loads the page again, for another household link', () => {
  const calls: string[] = [];
  vi.stubGlobal('window', Object.assign(new EventTarget(), {
    location: { hash: '#state=CA', reload: () => calls.push('reload') },
    scrollTo: (x: number, y: number) => calls.push(`scroll to ${x}, ${y}`),
  }));
  const stop = reloadOnHouseholdLink();
  window.dispatchEvent(new Event('hashchange'));
  stop();
  vi.unstubAllGlobals();
  expect(calls).toEqual(['scroll to 0, 0', 'reload']);
});
