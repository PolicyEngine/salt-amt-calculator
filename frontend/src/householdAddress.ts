/**
 * Older links to this page hold a household. The page no longer uses it, so a
 * script takes it out of the address before anything else runs.
 */

import type { BaselineScenario } from '@/types';

/**
 * Take a household out of the address, before and after the #. The baseline
 * stays, after the #, and so do a short list of campaign tags and the flag set
 * by pages that embed this app. The page runs this as an inline script, so it
 * can't use anything outside itself.
 */
export function dropHousehold(): void {
  const { pathname, search, hash } = window.location;
  // A section, such as #questions, has no answers in it.
  const holdsAnswers = hash.includes('=');
  const known = (value: string | null) =>
    value === 'Current Law' || value === 'Current Policy' ? value : null;
  const kept = new URLSearchParams();
  let baseline = holdsAnswers ? known(new URLSearchParams(hash.slice(1)).get('baseline')) : null;
  new URLSearchParams(search).forEach((value, key) => {
    if (/^(utm_.*|embedded|gclid|gbraid|wbraid|dclid|fbclid|_gl)$/.test(key)) kept.append(key, value);
    if (key === 'baseline' && !baseline) baseline = known(value);
  });
  const otherHash = holdsAnswers ? '' : hash;
  const rest = baseline ? `#${new URLSearchParams({ baseline })}` : otherHash;
  const query = kept.toString();
  const address = `${pathname}${query && `?${query}`}${rest}`;
  if (address === `${pathname}${search}${hash}`) return;
  // Next and Analytics wrap history.replaceState. The original doesn't show
  // them the old address, and Next can't write it again a moment later.
  window.History.prototype.replaceState.call(window.history, window.history.state, '', address);
}

/** The baseline in the address, if there is one that the page knows. */
export function baselineInAddress(): BaselineScenario | null {
  const baseline = new URLSearchParams(window.location.hash.slice(1)).get('baseline');
  return baseline === 'Current Law' || baseline === 'Current Policy' ? baseline : null;
}

/** Put the baseline in the address, so a visitor can share it. */
export function putBaselineInAddress(baseline: BaselineScenario): void {
  const { pathname, search } = window.location;
  window.History.prototype.replaceState.call(
    window.history,
    window.history.state,
    '',
    `${pathname}${search}#${new URLSearchParams({ baseline })}`,
  );
}
