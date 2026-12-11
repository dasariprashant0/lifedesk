// Section numbers (01, 02, ...) roll up from 00 when their section header is revealed.
import { prefersReducedMotion } from '../motion';
import { rollTo } from '../odometer';
import { revealWhenVisible } from '../reveal';

export function setUpSectionNumbers() {
  if (prefersReducedMotion) return;
  document.querySelectorAll<HTMLElement>('.section-header').forEach((header) => {
    const digits = header.querySelector<HTMLElement>('.section-number__digits');
    if (!digits) return;
    const value = digits.textContent!.trim();
    rollTo(digits, value.replace(/\d/g, '0'));
    revealWhenVisible(header, () => setTimeout(() => rollTo(digits, value), 200));
  });
}
