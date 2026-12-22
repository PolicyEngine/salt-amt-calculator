/**
 * The household goes after the # in the address. Browsers never send that part
 * to a server or to the next page. The ? part, where older links keep the
 * household, goes to both, and Google Analytics records it. Analytics can still
 * read the whole address when someone comes Back to a page the browser kept in
 * memory, so test that before turning Analytics on here.
 */

/** Finds a household after a #, whole or in part, by the names this app uses. */
export const HOUSEHOLD = /[#&](state|income|propertyTax|married|children|slide|baseline)=/;

/**
 * Move an older link's household after the #. A short list of campaign tags
 * stays for Analytics, and so does the flag set by pages that embed this app.
 * Any other tag goes. The page runs this as an inline script before Analytics
 * loads, so it can't use anything outside itself: give it HOUSEHOLD.
 */
export function moveHouseholdOutOfQuery(isHousehold: RegExp): void {
  const { search, pathname, hash } = window.location;
  const kept = new URLSearchParams();
  const household = new URLSearchParams();
  new URLSearchParams(search).forEach((value, key) => {
    const stays = /^(embedded|utm_\w+|gclid|gbraid|wbraid|dclid|fbclid|_gl)$/.test(key);
    (stays ? kept : household).append(key, value);
  });
  if (!household.toString()) return;
  // A newer link already has its household after the #. Anything else in the
  // query, such as a newsletter's own tag, must not replace it.
  const moved = isHousehold.test(hash) ? hash : `#${household}`;
  const query = kept.toString();
  // Analytics can wrap history.replaceState, which would show it the old address.
  window.History.prototype.replaceState.call(
    window.history,
    window.history.state,
    '',
    `${pathname}${query && `?${query}`}${moved}`,
  );
}

/** What this page last read or wrote after the #. */
let current = '';

/** Whether someone has opened another household link in this tab since then. */
const isNewHousehold = () =>
  HOUSEHOLD.test(window.location.hash) && window.location.hash !== current;

/** The household in the address, if there is one. */
export function householdParams(): string {
  current = window.location.hash;
  return current.slice(1);
}

/** Put a household in the address, or take it out if there is none to share. */
export function setHouseholdParams(params: string): void {
  // The page is about to reload with the new household, so leave it there.
  if (isNewHousehold()) return;
  const { pathname, search } = window.location;
  // Next wraps history.replaceState and writes the same address again a moment
  // later, which could undo a link opened in between.
  window.History.prototype.replaceState.call(
    window.history,
    window.history.state,
    '',
    `${pathname}${search}${params && `#${params}`}`,
  );
  current = window.location.hash;
}

/**
 * Load the household when a link to one opens in the same tab. Only the part
 * after the # changes then, so the browser doesn't load the page again itself.
 */
export function reloadOnHouseholdLink(): () => void {
  const reload = () => {
    if (!isNewHousehold()) return;
    window.scrollTo(0, 0);
    window.location.reload();
  };
  window.addEventListener('hashchange', reload);
  return () => window.removeEventListener('hashchange', reload);
}
