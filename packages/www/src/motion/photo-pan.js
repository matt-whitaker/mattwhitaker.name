import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// Scroll-scrubbed pan for an oversized photo: the image sits taller
// than its frame (CSS, under .js-motion) and slides up as the page
// scrolls down, revealing more of its lower part. `to` is the yPercent
// at the end of the range; it should keep the image's bottom edge at or
// below the frame's, i.e. at most -(overflow / height).
export function panPhoto(img, { trigger, start, end, to }) {
  if (!img) return;
  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
    gsap.fromTo(
      img,
      { yPercent: 0 },
      { yPercent: to, ease: 'none', scrollTrigger: { trigger, start, end, scrub: true } },
    );
  });
}
