// Reveals elements once, as they scroll into view, by adding .is-revealed (styles/motion.css).
// .is-reveal-done follows when the motion has finished, so styles can drop masks and clips.
// With reduced motion, or without IntersectionObserver, everything is revealed straight away.
import { prefersReducedMotion } from './motion';

type RevealCallback = () => void;

const waiting = new Set<Element>();
const callbacks = new Map<Element, RevealCallback>();

const observer =
  'IntersectionObserver' in window && !prefersReducedMotion
    ? new IntersectionObserver(
        (entries) => entries.forEach((entry) => entry.isIntersecting && revealNow(entry.target)),
        { rootMargin: '0px 0px -12% 0px', threshold: 0.15 },
      )
    : null;

function revealNow(element: Element) {
  if (!waiting.delete(element)) return;
  element.classList.add('is-revealed');
  observer?.unobserve(element);
  callbacks.get(element)?.();
}

/** Reveal `element` when it comes into view, then run `onReveal`. Safe to call twice. */
export function revealWhenVisible(element: Element, onReveal?: RevealCallback) {
  if (onReveal) callbacks.set(element, onReveal);
  if (waiting.has(element) || element.classList.contains('is-revealed')) return;
  waiting.add(element);
  if (observer) observer.observe(element);
  else revealNow(element);
}

/** Mark `element` as finished revealing after `ms`. */
export function markRevealDone(element: Element, ms: number) {
  setTimeout(() => element.classList.add('is-reveal-done'), ms);
}

let started = false;

/** Wires up every [data-reveal] element and section header on the page. */
export function setUpReveals() {
  if (started) return;
  started = true;

  // rows: each child is written in after the one before it
  document.querySelectorAll<HTMLElement>('[data-reveal="rows"]').forEach((list) => {
    const rows = Array.from(list.children) as HTMLElement[];
    rows.forEach((row, index) => row.style.setProperty('--reveal-index', String(index)));
    revealWhenVisible(list, () => markRevealDone(list, 150 + rows.length * 70 + 900));
  });

  // print: siblings that print are staggered
  document.querySelectorAll<HTMLElement>('[data-reveal="print"]').forEach((block) => {
    const siblings = Array.from(block.parentElement?.children ?? []).filter((el) =>
      el.matches('[data-reveal="print"]'),
    );
    const index = siblings.indexOf(block);
    block.style.setProperty('--reveal-index', String(index));
    revealWhenVisible(block, () => markRevealDone(block, 1500 + index * 80));
  });

  document
    .querySelectorAll('[data-reveal]:not([data-reveal="manual"]), .section-header')
    .forEach((element) => revealWhenVisible(element));

  // The last lines of the page never reach the trigger line, so at the very bottom,
  // reveal whatever is on screen.
  if (observer) {
    addEventListener(
      'scroll',
      () => {
        if (innerHeight + scrollY < document.documentElement.scrollHeight - 8) return;
        waiting.forEach((element) => {
          if (element.getBoundingClientRect().top < innerHeight) revealNow(element);
        });
      },
      { passive: true },
    );
  }
}
