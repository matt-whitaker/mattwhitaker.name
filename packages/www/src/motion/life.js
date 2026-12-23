import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// Same 880px line as the other pinned sections; below it (and under
// reduced motion) the CSS stacks the panels in normal flow and this
// file does nothing.
const DESKTOP_QUERY = '(min-width: 880px) and (prefers-reduced-motion: no-preference)';

// Scroll budget in viewport heights: an opening hang on the equal
// thirds, then for each panel a slide into its expanded state and a
// longer hang to read it.
const OPEN_HANG = 0.45;
const HANG = 1;
const MOVE = 0.35;
// Seconds the scrub takes to catch up to the scrollbar, so each slide
// eases in instead of snapping with the wheel.
const SMOOTHING = 0.8;
// flex-grow of the expanded panel; the slivers stay at 1.
const GROW = 9;

export function initLife() {
  const section = document.querySelector('[data-life]');
  if (!section) return;
  const panels = gsap.utils.toArray('[data-life-panel]', section);
  if (!panels.length) return;

  gsap.matchMedia().add(DESKTOP_QUERY, () => {
    const layer = (name) => panels.map((panel) => panel.querySelector(`[data-life-${name}]`));
    const condensed = layer('condensed');
    const sliver = layer('sliver');
    const full = layer('full');

    gsap.set(panels, { flexGrow: 1 });
    gsap.set(condensed, { opacity: 1 });
    gsap.set([...sliver, ...full], { opacity: 0 });

    const total = OPEN_HANG + panels.length * (MOVE + HANG);
    const tl = gsap.timeline({
      defaults: { ease: 'power2.inOut', duration: MOVE },
      scrollTrigger: {
        trigger: section,
        start: 'top top',
        end: () => '+=' + total * window.innerHeight,
        pin: true,
        scrub: SMOOTHING,
        anticipatePin: 1,
        invalidateOnRefresh: true,
      },
    });

    tl.to({}, { duration: OPEN_HANG });
    panels.forEach((_, k) => {
      const at = tl.duration();
      tl.to(panels, { flexGrow: (i) => (i === k ? GROW : 1) }, at);
      tl.to(condensed, { opacity: 0 }, at);
      panels.forEach((_, i) => {
        tl.to(full[i], { opacity: i === k ? 1 : 0 }, at);
        tl.to(sliver[i], { opacity: i === k ? 0 : 1 }, at);
      });
      tl.to({}, { duration: HANG });
    });
  });
}
