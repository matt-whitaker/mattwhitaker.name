import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// Scroll-scrubbed pan for an oversized photo: the image sits taller
// than its frame (CSS, under .js-motion) and slides up as the page
// scrolls down, revealing more of its lower part. `from`/`to` are
// yPercent at the range's ends; `to` should keep the image's bottom
// edge at or below the frame's, i.e. at most -(overflow / height). A
// later segment on the same photo passes the previous `to` as its
// `from`; it must not render that start value before its range begins.
export function panPhoto(img, { trigger, start, end, from = 0, to }) {
  if (!img) return;
  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
    gsap.fromTo(
      img,
      { yPercent: from },
      {
        yPercent: to,
        ease: 'none',
        immediateRender: from === 0,
        scrollTrigger: { trigger, start, end, scrub: true },
      },
    );
  });
}
