import { ScrollTrigger } from 'gsap/ScrollTrigger';

// Keeps the URL hash live against scroll position (scrollspy), and
// re-scrolls to a deep link's actual landing spot once pins are built
// (a native /#music jump happens before the career pin's spacer exists).
// Section detection uses IntersectionObserver rather than a ScrollTrigger
// range, for the same drift reason as the nav invert in emwhit.js.
export function initHashSync() {
  // Homepage only — detail pages share components (e.g. SocialFooter's
  // #contact) but shouldn't grow hashes while scrolling.
  const hero = document.querySelector('[data-hero]');
  const sections = Array.from(document.querySelectorAll('section[id]'));
  if (!hero || !sections.length) return;

  // Captured before the observer's initial callback can overwrite it.
  const deepLinkId = window.location.hash.slice(1);
  const baseUrl = () => window.location.pathname + window.location.search;

  let current = null;
  const setHash = (id) => {
    if (id === current) return;
    current = id;
    history.replaceState(null, '', id === sections[0].id ? baseUrl() : baseUrl() + '#' + id);
  };

  // The sticky hero stays under the line while the resume scrolls over
  // it, so more than one section can intersect: the last in DOM order
  // is the one on top.
  const intersecting = new Set();
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) intersecting.add(entry.target);
        else intersecting.delete(entry.target);
      }
      const top = sections.filter((section) => intersecting.has(section)).at(-1);
      if (top) setHash(top.id);
    },
    // Collapses the observation root to a single line 30% down the
    // viewport (percentages sum to 100, so no overlap or dead zones
    // between sections in flow).
    { rootMargin: '-30% 0px -70% 0px' },
  );
  sections.forEach((section) => observer.observe(section));

  // Short final sections (contact) may never reach the center line on
  // tall viewports — scrolled to the very bottom, credit the last one.
  window.addEventListener(
    'scroll',
    () => {
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
        setHash(sections[sections.length - 1].id);
      }
    },
    { passive: true },
  );

  // The hero lands at the page top: it is sticky under the resume, so
  // once scrolled past, its measured top is always the viewport's and a
  // native jump to it goes nowhere. Pinned sections land at their pin's
  // engage point, plus any data-pin-lead (in viewports) the pin spends
  // before the section is actually in view; everything else at its own
  // top, less the fixed nav's height so headings don't start underneath
  // it.
  const landingFor = (el) => {
    if (el === hero) return 0;
    const pinned = ScrollTrigger.getAll().find((st) => st.pin === el);
    const navHeight = document.querySelector('[data-nav]')?.getBoundingClientRect().height ?? 0;
    if (pinned) return pinned.start + (Number(el.dataset.pinLead) || 0) * window.innerHeight;
    return Math.max(0, el.getBoundingClientRect().top + window.scrollY - navHeight);
  };

  // Same-page links scroll to the real landing spot rather than where a
  // native jump would go (the stuck hero's current position, a pinned
  // section's spacer top before its lead).
  document.querySelectorAll('a[href^="#"], a[href^="/#"]').forEach((link) => {
    link.addEventListener('click', (event) => {
      const el = document.getElementById(link.hash.slice(1));
      if (!el) return;
      event.preventDefault();
      window.scrollTo({ top: landingFor(el), behavior: 'smooth' });
    });
  });

  if (!deepLinkId) return;

  const jumpToDeepLink = () => {
    const el = document.getElementById(deepLinkId);
    if (!el) return;
    // 'instant' also bypasses the html { scroll-smooth } rule — a slow
    // animated crawl to a deep link would just delay the content.
    window.scrollTo({ top: landingFor(el), behavior: 'instant' });
  };

  // window load, not init time: ScrollTrigger does its own final
  // refresh at load (fonts/images settled), and pin positions are only
  // trustworthy after it. The rAF puts us after that refresh.
  if (document.readyState === 'complete') {
    requestAnimationFrame(jumpToDeepLink);
  } else {
    window.addEventListener('load', () => requestAnimationFrame(jumpToDeepLink), { once: true });
  }
}
