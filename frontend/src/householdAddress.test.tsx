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
  ['an older link with a hyphen in its tag', `?${HOUSEHOLD}&utm_source-platform=abc`, `?utm_source-platform=abc#${HOUSEHOLD}`],
  ['an older embedded link', `?embedded=true&${HOUSEHOLD}`, `?embedded=true#${HOUSEHOLD}`],
  ['an older link to a section', `?${HOUSEHOLD}#questions`, `#${HOUSEHOLD}`],
  ['an older link with something else after the #', `?${HOUSEHOLD}#section=questions`, `#${HOUSEHOLD}`],
  ['an older link with an answer inside something else', `?${HOUSEHOLD}#section=faq#income=3`, `#${HOUSEHOLD}`],
  ['a newer link', `#${HOUSEHOLD}`, `#${HOUSEHOLD}`],
  ['a newer link in other spellings', '?mc_cid=1#?%69ncome=50000', '#income=50000'],
  ['a newer link with an unknown tag', `?mc_cid=1#${HOUSEHOLD}`, `#${HOUSEHOLD}`],
  ['a page with no household', '', ''],
  ['a section with no household', '#questions', '#questions'],
])('%s ends with its household only after the #', (_label, opened, expected) => {
  open(PATH + opened);
  runPageScript();
  expect(address()).toBe(PATH + expected);
});

it.each(HOUSEHOLD.split('&'))('keeps the newer %s and fills in the rest from an older link', (part) => {
  const [name] = part.split('=');
  const older = new URLSearchParams(HOUSEHOLD);
  older.set(name, 'older');
  open(`${PATH}?${older}#${part}`);
  runPageScript();
  expect(window.location.search).toBe('');
  expect(Object.fromEntries(new URLSearchParams(window.location.hash.slice(1))))
    .toEqual(Object.fromEntries(new URLSearchParams(HOUSEHOLD)));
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

it.each([
  ['#state=CA', ['scroll to 0, 0', 'reload']],
  ['#?%69ncome=50000', ['scroll to 0, 0', 'reload']],
  ['#section=faq#income=3', []],
  ['#questions', []],
])('for %s opened in the same tab, does %j', (hash, expected) => {
  const calls: string[] = [];
  vi.stubGlobal('window', Object.assign(new EventTarget(), {
    location: { hash, reload: () => calls.push('reload') },
    scrollTo: (x: number, y: number) => calls.push(`scroll to ${x}, ${y}`),
  }));
  const stop = reloadOnHouseholdLink();
  window.dispatchEvent(new Event('hashchange'));
  stop();
  vi.unstubAllGlobals();
  expect(calls).toEqual(expected);
});
