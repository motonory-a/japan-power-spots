// Only reviewed constants enter this event. No form, label, URL or dataset values.
(() => {
  'use strict';
  const site = 'psj';
  const routes = [["ja", "/japan-power-spots/"], ["en", "/japan-power-spots/en/"], ["zh", "/japan-power-spots/zh/"], ["ko", "/japan-power-spots/ko/"], ["fr", "/japan-power-spots/fr/"], ["es", "/japan-power-spots/es/"]];
  const actions = [["#diagnose", "diagnose"],
    ["#companion-add", "add_companion"],
    ["#reset-search", "reset_filters"],
    ["#course-more", "more_courses"],
    ["#near-start", "nearby"],
    [".hero-cta", "open_finder"],
    [".ed-door[href=\"cities/\"]", "cities"],
    [".ed-door[href=\"finder/\"]", "finder"],
    [".ed-door[href=\"../en/spots/\"]", "spots"]];
  if (window.__siteClickBound) return;
  window.__siteClickBound = true;
  document.addEventListener('click', event => {
    const button = event.target.closest?.('button,a');
    if (!button || button.matches(':disabled,[aria-disabled="true"]')) return;
    const match = actions.find(([selector]) => button.matches(selector));
    if (!match || typeof window.gtag !== 'function') return;
    const [lang, page] = routes.find(([, path]) => location.pathname === path || location.pathname === path+'index.html') || routes[0];
    try {
      window.gtag('event', 'site_button', {
        send_to: 'G-CX2WH9VGQ5', site_id: site, button_id: match[1], site_lang: lang,
        page_location: 'https://motonory-a.github.io'+page, page_title: site, page_referrer: ''
      });
    } catch { /* Analytics must never interrupt the action. */ }
  }, true);
})();
