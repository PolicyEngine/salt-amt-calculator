/**
 * Older links to this page hold a household. The page no longer uses it, so it
 * moves the household after the # at once, then takes it out of the address.
 * Browsers never send the part after the # to a server or to the next page. The
 * ? part goes to both, and Google Analytics records it. Analytics can still
 * read the whole address when someone comes Back to a page the browser kept in
 * memory, so test that before turning Analytics on here.
 */

/** The names of a household's answers in the address. Some of them are enough. */
export const HOUSEHOLD = ['state', 'income', 'propertyTax', 'married', 'children', 'slide', 'baseline'];

/**
 * Move an older link's household after the #. A short list of campaign tags
 * stays for Analytics, and so does the flag set by pages that embed this app.
 * Any other tag goes. The page runs this as an inline script before Analytics
 * loads, so it can't use anything outside itself: give it HOUSEHOLD.
 */
export function moveHouseholdOutOfQuery(names: string[]): void {
  const { search, pathname, hash } = window.location;
  const kept = new URLSearchParams();
  const older = new URLSearchParams();
  new URLSearchParams(search).forEach((value, key) => {
    const stays = /^(utm_.*|embedded|gclid|gbraid|wbraid|dclid|fbclid|_gl)$/.test(key);
    (stays ? kept : older).append(key, value);
  });
  if (!older.toString()) return;
  // A newer link already has its household after the #. An older link's answers
  // fill in any it lacks. Another tag, such as a newsletter's own, must not.
  const newer = new URLSearchParams(hash.slice(1));
  let moved = older;
  if (names.some((name) => newer.get(name))) {
    moved = newer;
    for (const name of names) {
      const value = older.get(name);
      if (value && !newer.get(name)) newer.set(name, value);
    }
  }
  const query = kept.toString();
  // Analytics can wrap history.replaceState, which would show it the old address.
  window.History.prototype.replaceState.call(
    window.history,
    window.history.state,
    '',
    `${pathname}${query && `?${query}`}#${moved}`,
  );
}

/** What this page last read or wrote after the #. */
let current = '';

/** Whether someone has opened another household link in this tab since then. */
const isNewHousehold = () => {
  const { hash } = window.location;
  const params = new URLSearchParams(hash.slice(1));
  return hash !== current && HOUSEHOLD.some((name) => params.get(name));
};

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
