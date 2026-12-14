// 03 Loudness: the clock rings only while the Ring row is on screen.
import { prefersReducedMotion } from '../motion';

export function setUpRingingClock() {
  const scale = document.querySelector<HTMLElement>('.loudness-scale');
  const ringRow = scale?.querySelector('.loudness-level--ring');
  if (!scale || !ringRow || prefersReducedMotion || !('IntersectionObserver' in window)) return;
  new IntersectionObserver(
    (entries) => entries.forEach((entry) => scale.classList.toggle('is-ringing', entry.isIntersecting)),
    { threshold: 0.25 },
  ).observe(ringRow);
}
