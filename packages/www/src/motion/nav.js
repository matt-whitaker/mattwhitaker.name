import { ScrollTrigger } from 'gsap/ScrollTrigger';

const TOP_CLASSES = ['bg-transparent', 'border-transparent'];
const SCROLLED_CLASSES = ['bg-paper/85', 'backdrop-blur-sm', 'border-ink/10'];

export function initNav() {
  const nav = document.querySelector('[data-nav]');
  const resume = document.querySelector('[data-resume]');
  if (nav && resume) {
    // The resume's top reaching the nav is the cue (the hero is sticky
    // under it, so its own edges never cross anything). Only that
    // crossing matters, in either direction; onToggle would also fire
    // as the page bottoms out.
    const swap = (add, remove) => {
      nav.classList.remove(...remove);
      nav.classList.add(...add);
    };
    ScrollTrigger.create({
      trigger: resume,
      start: () => 'top ' + nav.getBoundingClientRect().height,
      end: 'max',
      onEnter: () => swap(SCROLLED_CLASSES, TOP_CLASSES),
      onEnterBack: () => swap(SCROLLED_CLASSES, TOP_CLASSES),
      onLeaveBack: () => swap(TOP_CLASSES, SCROLLED_CLASSES),
    });
  } else if (nav) {
    // No resume on this page (project detail pages) — there's nothing to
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
