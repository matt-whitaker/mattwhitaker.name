import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// Same 880px line as the other pinned sections. Desktop runs the panels
// as a row; mobile runs them as a column whose stage also grows from
// the bottom half to the whole viewport, covering the photo, as the
// first panel expands. Under reduced motion neither matches and the CSS
// stacks the panels in normal flow.
const DESKTOP_QUERY = '(min-width: 880px) and (prefers-reduced-motion: no-preference)';
const MOBILE_QUERY = '(max-width: 879.98px) and (prefers-reduced-motion: no-preference)';

// Scroll budget in viewport heights: an opening hang on the equal
// thirds, then for each panel a slide into its expanded state and a
// longer hang to read it.
const OPEN_HANG = 0.45;
const HANG = 0.65;
const MOVE = 0.35;
// Seconds the scrub takes to catch up to the scrollbar, so each slide
// eases in instead of snapping with the wheel.
const SMOOTHING = 0.8;
// While the stage is still on its equal thirds the panels are a menu:
// this class turns on the hover zoom and pointer, and a click scrolls
// to the point where that panel has just finished expanding.
const CHOOSING_CLASS = 'life__stage--choosing';
// flex-grow of the expanded panel; the slivers stay at 1.
const GROW = 9;

export function initLife() {
  const section = document.querySelector('[data-life]');
  if (!section) return;
  const stage = section.querySelector('[data-life-stage]');
  const panels = gsap.utils.toArray('[data-life-panel]', section);
  if (!stage || !panels.length) return;

  gsap.matchMedia().add({ desktop: DESKTOP_QUERY, mobile: MOBILE_QUERY }, (ctx) => {
    const { mobile } = ctx.conditions;
    const layer = (name) => panels.map((panel) => panel.querySelector(`[data-life-${name}]`));
    const condensed = layer('condensed');
    const sliver = layer('sliver');
    const full = layer('full');

    gsap.set(panels, { flexGrow: 1 });
    if (mobile) gsap.set(stage, { height: '50%' });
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
        onUpdate: (self) => {
          stage.classList.toggle(CHOOSING_CLASS, self.progress <= OPEN_HANG / total);
        },
      },
    });
    const trigger = tl.scrollTrigger;

    const expandedAt = (k) => (OPEN_HANG + k * (MOVE + HANG) + MOVE + HANG * 0.1) / total;
    const onPick = panels.map((_, k) => () => {
      if (!stage.classList.contains(CHOOSING_CLASS)) return;
      const top = trigger.start + expandedAt(k) * (trigger.end - trigger.start);
      window.scrollTo({ top, behavior: 'smooth' });
    });
    panels.forEach((panel, k) => panel.addEventListener('click', onPick[k]));

    tl.to({}, { duration: OPEN_HANG });
    panels.forEach((_, k) => {
      const at = tl.duration();
      tl.to(panels, { flexGrow: (i) => (i === k ? GROW : 1) }, at);
      if (mobile && k === 0) tl.to(stage, { height: '100%' }, at);
      tl.to(condensed, { opacity: 0 }, at);
      panels.forEach((_, i) => {
        tl.to(full[i], { opacity: i === k ? 1 : 0 }, at);
        tl.to(sliver[i], { opacity: i === k ? 0 : 1 }, at);
      });
      tl.to({}, { duration: HANG });
    });

    return () => {
      panels.forEach((panel, k) => panel.removeEventListener('click', onPick[k]));
      stage.classList.remove(CHOOSING_CLASS);
    };
  });
}
