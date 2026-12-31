import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, expect, it, vi } from 'vitest';
import Page from '@/app/page';
import { baselineInAddress, putBaselineInAddress } from './householdAddress';

vi.mock('@/app/AppClient', () => ({ default: () => null }));

const PATH = '/us/salternative';
const ANSWERS = 'state=NY&income=77777&propertyTax=9000&married=true&children=2&slide=3';
const HOUSEHOLD = `${ANSWERS}&baseline=Current+Policy`;
const BASELINE = '#baseline=Current+Policy';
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
  ['an older link', `?${HOUSEHOLD}`, BASELINE],
  ['an older link without a baseline', `?${ANSWERS}`, ''],
  ['an older link with an unknown baseline', `?${ANSWERS}&baseline=77777`, ''],
  ...['utm_source', 'utm_source-platform', 'gclid', 'gbraid', 'wbraid', 'dclid', 'fbclid', '_gl', 'embedded'].map((tag) => [
    `an older link with ${tag}`,
    `?${HOUSEHOLD}&${tag}=abc`,
    `?${tag}=abc${BASELINE}`,
  ]),
  ['an older link to a section', `?${HOUSEHOLD}#questions`, BASELINE],
  ['an older link with an answer inside something else', `?${ANSWERS}#section=faq#income=3`, ''],
  ['a newer link', `#${HOUSEHOLD}`, BASELINE],
  ['a newer link without a baseline', `#${ANSWERS}`, ''],
  ['a newer link in other spellings', '?mc_cid=1#?%69ncome=50000', ''],
  ['a link with answers in both places', `?${ANSWERS}&baseline=Current+Law#${HOUSEHOLD}`, BASELINE],
  ['a link with only the older baseline known', `?${HOUSEHOLD}#baseline=Other`, BASELINE],
  ['a link to a baseline', BASELINE, BASELINE],
  ['a page with no household', '', ''],
  ['a section with no household', '#questions', '#questions'],
])('%s keeps nothing of a household, before the app starts', (_label, opened, expected) => {
  open(PATH + opened);
  runPageScript();
  expect(address()).toBe(PATH + expected);
});

it('never shows an older address to the copy Analytics made of replaceState', () => {
  open(`${PATH}?${HOUSEHOLD}`);
  const wrapped = vi.spyOn(window.history, 'replaceState');
  runPageScript();
  expect(address()).toBe(PATH + BASELINE);
  expect(wrapped).not.toHaveBeenCalled();
});

it('writes the baseline after any campaign tags, past the copy Next made of replaceState', () => {
  window.history.replaceState({ __NA: true }, '', `${PATH}?utm_source=newsletter`);
  const wrapped = vi.spyOn(window.history, 'replaceState');
  putBaselineInAddress('Current Policy');
  expect(address()).toBe(`${PATH}?utm_source=newsletter${BASELINE}`);
  expect(baselineInAddress()).toBe('Current Policy');
  expect(wrapped).not.toHaveBeenCalled();
  expect(window.history.state).toEqual({ __NA: true });
});
