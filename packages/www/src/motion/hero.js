import gsap from 'gsap';
import { panPhoto } from './photo-pan.js';

// The hero photo is 140% of its frame (style.css), so a full pan is
// -40/140 of its own height.
const PHOTO_PAN = -28.5;

export function initHero() {
  const hero = document.querySelector('[data-hero]');
  const items = gsap.utils.toArray('[data-hero-item]');
  if (!hero || !items.length) return;

  panPhoto(hero.querySelector('[data-hero-photo]'), {
    trigger: hero,
    start: 'top top',
    end: 'bottom top',
    to: PHOTO_PAN,
  });

  const mm = gsap.matchMedia();

  mm.add('(prefers-reduced-motion: no-preference)', () => {
    gsap.to(items, {
      opacity: 1,
      y: 0,
      duration: 0.4,
      ease: 'power2.out',
      stagger: 0.08,
    });
  });
}
