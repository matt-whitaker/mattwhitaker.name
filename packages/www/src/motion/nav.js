import { ScrollTrigger } from 'gsap/ScrollTrigger';

const TOP_CLASSES = ['bg-transparent', 'border-transparent', 'nav--over-hero'];
const SCROLLED_CLASSES = ['bg-paper/85', 'backdrop-blur-sm', 'border-ink/10'];

export function initNav() {
  const nav = document.querySelector('[data-nav]');
  const hero = document.querySelector('#intro');
  if (nav && hero) {
    // `end: 'max'` keeps the trigger active for the rest of the page;
    // without it start and end coincide and the toggle fires on and
    // straight back off as the hero's bottom crosses the top.
    ScrollTrigger.create({
      trigger: hero,
      start: 'bottom top',
      end: 'max',
      onToggle: (self) => {
        const [add, remove] = self.isActive
          ? [SCROLLED_CLASSES, TOP_CLASSES]
          : [TOP_CLASSES, SCROLLED_CLASSES];
        nav.classList.remove(...remove);
        nav.classList.add(...add);
      },
    });
  } else if (nav) {
    // No hero on this page (project detail pages) — there's nothing to
    // scroll out of, so the nav just gets its scrolled treatment
    // permanently instead of sitting transparent over content.
    nav.classList.remove(...TOP_CLASSES);
    nav.classList.add(...SCROLLED_CLASSES);
  }

  // The mobile menu is a native <details> — it already opens/closes
  // without any JS. This just closes it back up after a link inside
  // is tapped, since <details> has no built-in "close on select".
  const menu = document.querySelector('[data-nav-menu]');
  if (menu) {
    menu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        menu.removeAttribute('open');
      });
    });
  }
}
