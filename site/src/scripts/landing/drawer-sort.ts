// 01 The sort: as you scroll, the stage pins and each piece of paper lifts off the desk and
// files itself into its line in the ledger. Built on GSAP ScrollTrigger (scrubbed, so scrolling
// back un-files the paper). Returns false when it can't run, so the caller can fall back.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from '../motion';
import type { Ledger } from './ledger';

// The order the paper is filed in: as it lies on the desk, top left first.
const FILING_ORDER = ['sticky', 'bill', 'passport', 'clock', 'renewal', 'envelope', 'iou', 'tablets'];
const STEP = 0.8; // timeline seconds between one paper and the next
const FLIGHT = 1.1; // timeline seconds for one paper to lift and fly to its line

// A row is written in from the left; the ruled line under it stays, like a ledger page.
const writtenTo = (percent: number) =>
  `polygon(-3% 0%, ${percent}% 0%, ${percent}% 96%, 100% 96%, 100% 100%, -3% 100%)`;

/** Offset of `element` from `ancestor`, through offsetParents (ignores transforms). */
function offsetWithin(element: HTMLElement, ancestor: HTMLElement) {
  let x = 0;
  let y = 0;
  for (
    let node: HTMLElement | null = element;
    node && node !== ancestor;
    node = node.offsetParent as HTMLElement
  ) {
    x += node.offsetLeft;
    y += node.offsetTop;
  }
  return { x, y };
}

export function setUpDrawerSort(ledger: Ledger): boolean {
  const stage = document.querySelector<HTMLElement>('.drawer-stage');
  if (prefersReducedMotion || !stage) return false;
  gsap.registerPlugin(ScrollTrigger);

  const desk = stage.querySelector<HTMLElement>('.desk')!;
  const emptyNote = desk.querySelector<HTMLElement>('.desk__empty-note')!;
  const deskCount = stage.querySelector<HTMLElement>('[data-count="desk"]')!;
  const listCount = stage.querySelector<HTMLElement>('[data-count="list"]')!;
  stage.classList.add('is-pinned-layout');

  const pairs = FILING_ORDER.map((key) => {
    const row = ledger.element.querySelector<HTMLElement>(`.ledger__row[data-paper="${key}"]`)!;
    return {
      paper: desk.querySelector<HTMLElement>(`.desk__paper[data-paper="${key}"]`)!,
      row,
      thumbnail: row.querySelector<HTMLElement>('.ledger__thumbnail')!,
      thumbnailArt: row.querySelector<SVGElement>('.ledger__thumbnail svg')!,
    };
  });

  // Start with everything on the desk and nothing in the ledger.
  pairs.forEach(({ row }) => row.classList.add('is-unfiled'));
  gsap.set(
    pairs.map((pair) => pair.row),
    { clipPath: writtenTo(0) },
  );
  gsap.set(
    pairs.map((pair) => pair.thumbnailArt),
    { autoAlpha: 0 },
  );
  // GSAP takes over the CSS rotation so it can animate it.
  pairs.forEach(({ paper }) => {
    const rotation = parseFloat(getComputedStyle(paper).getPropertyValue('--rotation')) || 0;
    paper.style.transform = 'none';
    gsap.set(paper, { rotation });
  });
  deskCount.textContent = String(pairs.length);
  listCount.textContent = '0';
  ledger.recountTotals();

  // Where a paper has to move, and how far to shrink, to land on its row's thumbnail.
  function flightTo(pair: (typeof pairs)[number]) {
    const from = offsetWithin(pair.paper, stage!);
    const to = offsetWithin(pair.thumbnail, stage!);
    const { offsetWidth: paperWidth, offsetHeight: paperHeight } = pair.paper;
    const { offsetWidth: slotWidth, offsetHeight: slotHeight } = pair.thumbnail;
    return {
      x: to.x + slotWidth / 2 - (from.x + paperWidth / 2),
      y: to.y + slotHeight / 2 - (from.y + paperHeight / 2),
      scale: Math.min(slotWidth / paperWidth, slotHeight / paperHeight) * 0.96,
    };
  }

  const headerHeight = () => document.querySelector<HTMLElement>('.site-header')?.offsetHeight ?? 0;
  let filedCount = -1;

  const timeline = gsap.timeline({
    defaults: { ease: 'power2.inOut' },
    scrollTrigger: {
      trigger: stage,
      start: () => `top ${headerHeight()}`,
      end: () => `+=${Math.round(window.innerHeight * 2.4)}`,
      pin: true,
      scrub: 0.6,
      invalidateOnRefresh: true,
      onUpdate(trigger) {
        const time = trigger.progress * timeline.duration();
        let filed = 0;
        pairs.forEach(({ row }, i) => {
          const isFiled = time >= i * STEP + FLIGHT - 0.1;
          row.classList.toggle('is-unfiled', !isFiled);
          if (isFiled) filed++;
        });
        if (filed !== filedCount) {
          filedCount = filed;
          listCount.textContent = String(filed);
          deskCount.textContent = String(pairs.length - filed);
          ledger.recountTotals();
        }
      },
      onLeave: () => ledger.demonstrateSettling(500),
    },
  });

  pairs.forEach((pair, i) => {
    const start = i * STEP;
    const landing = start + FLIGHT - 0.1;
    // lift: straighten up and come forward
    timeline.to(
      pair.paper,
      { scale: 1.08, rotation: 0, zIndex: 10, duration: 0.25, ease: 'power1.out' },
      start,
    );
    // fly to the row and shrink into the thumbnail
    timeline.to(
      pair.paper,
      {
        x: () => flightTo(pair).x,
        y: () => flightTo(pair).y,
        scale: () => flightTo(pair).scale,
        duration: FLIGHT - 0.25,
      },
      start + 0.25,
    );
    // the row is written in, with a brief orange wash
    timeline.to(pair.row, { clipPath: writtenTo(100), duration: 0.5, ease: 'power2.out' }, landing);
    timeline.fromTo(
      pair.row,
      { backgroundColor: 'rgba(255,69,0,0.18)' },
      { backgroundColor: 'rgba(255,69,0,0)', duration: 0.7, ease: 'none', immediateRender: false },
      landing,
    );
  });
  timeline.to(emptyNote, { opacity: 1, duration: 0.5 }, '>-0.2');
  timeline.to({}, { duration: 0.5 }); // a beat of stillness before the pin releases

  addEventListener('load', () => ScrollTrigger.refresh());
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
  return true;
}
