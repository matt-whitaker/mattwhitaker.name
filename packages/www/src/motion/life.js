import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { panPhoto } from './photo-pan.js';

// Same 880px line as the other pinned sections. Desktop runs the panels
// as a row, mobile as a column. Either way the stage starts as the
// bottom half and, as the first panel expands, grows up over the photo
// (STAGE_GROWN of the viewport) while the bubble fades out. Under
// reduced motion neither matches and the CSS stacks the panels in
// normal flow.
const DESKTOP_QUERY = '(min-width: 880px) and (prefers-reduced-motion: no-preference)';
const MOBILE_QUERY = '(max-width: 879.98px) and (prefers-reduced-motion: no-preference)';
const STAGE_GROWN = { desktop: '75%', mobile: '100%' };
// Set on the nav while the section is under it; style.css thins the
// nav's backdrop so the photo and panels show through.
const NAV_OVER_LIFE_CLASS = 'nav--over-life';
// The photo is 150% of its frame (style.css) and starts showing its top.
// It pans up while the resume reveals the section, holds through the
// rest of the pin, then pans on as the section scrolls away, using the
// whole overflow by the end: -50/150. The two legs cover equal scroll
// (a viewport each), so the midpoint is half.
const PHOTO_PAN = -33.3;

// Scroll budget in viewport heights: first a hold while the resume
// glides off the pinned section (the .overlap wrapper in style.css ends
// a viewport early), then an opening hang on the equal thirds, then for
// each panel a slide into its expanded state and a longer hang to read
// it. REVEAL must match the wrapper's negative margin and the section's
// data-pin-lead, which hash-sync.js reads for jumps.
const REVEAL = 1;
const OPEN_HANG = 0.45;
const HANG = 0.65;
const MOVE = 0.35;
// Seconds the scrub takes to catch up to the scrollbar, so each slide
// eases in instead of snapping with the wheel.
const SMOOTHING = 0.8;
// Any panel that isn't the expanded one (all of them on the opening
// thirds) is a menu item: this class turns on the hover zoom and
// pointer, and a click scrolls to the point where that panel has just
// finished expanding.
const PICKABLE_CLASS = 'life-panel--pickable';
// flex-grow of the expanded panel; the slivers stay at 1.
const GROW = 9;

export function initLife() {
  const section = document.querySelector('[data-life]');
  if (!section) return;
  const stage = section.querySelector('[data-life-stage]');
  const bubble = section.querySelector('[data-life-bubble]');
  const panels = gsap.utils.toArray('[data-life-panel]', section);
  if (!stage || !panels.length) return;

  gsap.matchMedia().add({ desktop: DESKTOP_QUERY, mobile: MOBILE_QUERY }, (ctx) => {
    const { mobile } = ctx.conditions;
    const layer = (name) => panels.map((panel) => panel.querySelector(`[data-life-${name}]`));
    const condensed = layer('condensed');
    const sliver = layer('sliver');
    const full = layer('full');

    gsap.set(panels, { flexGrow: 1 });
    gsap.set(stage, { height: '50%' });
    gsap.set(condensed, { opacity: 1 });
    gsap.set([...sliver, ...full], { opacity: 0 });

    const lead = REVEAL + OPEN_HANG;
    const total = lead + panels.length * (MOVE + HANG);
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
          const current = expandedIndex(self.progress);
          panels.forEach((panel, k) => panel.classList.toggle(PICKABLE_CLASS, k !== current));
        },
      },
    });
    const trigger = tl.scrollTrigger;

    const segmentStart = (k) => (lead + k * (MOVE + HANG)) / total;
    const expandedIndex = (progress) => panels.findLastIndex((_, k) => progress >= segmentStart(k));
    const expandedAt = (k) => segmentStart(k) + (MOVE + HANG * 0.1) / total;
    const onPick = panels.map((panel, k) => () => {
      if (!panel.classList.contains(PICKABLE_CLASS)) return;
      const top = trigger.start + expandedAt(k) * (trigger.end - trigger.start);
      window.scrollTo({ top, behavior: 'smooth' });
    });
    panels.forEach((panel, k) => panel.addEventListener('click', onPick[k]));

    tl.to({}, { duration: lead });
    panels.forEach((_, k) => {
      const at = tl.duration();
      tl.to(panels, { flexGrow: (i) => (i === k ? GROW : 1) }, at);
      if (k === 0) {
        tl.to(stage, { height: STAGE_GROWN[mobile ? 'mobile' : 'desktop'] }, at);
        if (bubble) tl.to(bubble, { opacity: 0 }, at);
      }
      tl.to(condensed, { opacity: 0 }, at);
      panels.forEach((_, i) => {
        tl.to(full[i], { opacity: i === k ? 1 : 0 }, at);
        tl.to(sliver[i], { opacity: i === k ? 0 : 1 }, at);
      });
      tl.to({}, { duration: HANG });
    });

    // A trigger on a pinned element doesn't see the pin, so these ranges
    // are built from the pin's own numbers. The photo pans while the
    // resume uncovers it (its frame is the top half, so that is the
    // back half of the reveal: from the resume's bottom reaching the
    // frame's bottom until it clears the top), then from the pin's
    // release until the section's bottom clears the top; the nav thins
    // from the resume's bottom passing it until that same point.
    const photo = section.querySelector('[data-life-photo]');
    const frame = photo.parentElement;
    const revealEnd = () => trigger.start + REVEAL * window.innerHeight;
    panPhoto(photo, {
      trigger: section,
      start: () => revealEnd() - frame.offsetHeight,
      end: revealEnd,
      to: PHOTO_PAN / 2,
    });
    panPhoto(photo, {
      trigger: section,
      start: () => trigger.end,
      end: () => trigger.end + section.offsetHeight,
      from: PHOTO_PAN / 2,
      to: PHOTO_PAN,
    });
    markNavOverLife(section, {
      start: () => revealEnd() - navHeight(),
      end: () => trigger.end + section.offsetHeight,
    });

    return () => {
      panels.forEach((panel, k) => {
        panel.removeEventListener('click', onPick[k]);
        panel.classList.remove(PICKABLE_CLASS);
      });
    };
  });

  gsap.matchMedia().add('(prefers-reduced-motion: reduce)', () => {
    markNavOverLife(section, { start: () => 'top ' + navHeight(), end: 'bottom top' });
  });
}

function navHeight() {
  return document.querySelector('[data-nav]')?.getBoundingClientRect().height ?? 0;
}

function markNavOverLife(section, range) {
  const nav = document.querySelector('[data-nav]');
  if (!nav) return;
  ScrollTrigger.create({
    trigger: section,
    ...range,
    onToggle: (self) => nav.classList.toggle(NAV_OVER_LIFE_CLASS, self.isActive),
  });
}
