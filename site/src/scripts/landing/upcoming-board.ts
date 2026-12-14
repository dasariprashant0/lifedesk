// The hero board: days until each item, counted from today, sorted soonest first.
// The counts sit at 000 until the board is revealed, then roll up to their dates.
import { prefersReducedMotion } from '../motion';
import { rollTo } from '../odometer';
import { revealWhenVisible } from '../reveal';

const DAY_MS = 864e5;

/** Days from `today` to the next occurrence of `due`: "MM-DD" yearly, or "mDD" monthly. */
export function daysUntil(due: string, today: Date): number {
  let next: Date;
  if (due.startsWith('m')) {
    const dayOfMonth = Number(due.slice(1));
    next = new Date(today.getFullYear(), today.getMonth(), dayOfMonth);
    if (next < today) next = new Date(today.getFullYear(), today.getMonth() + 1, dayOfMonth);
  } else {
    const [month, day] = due.split('-').map(Number);
    next = new Date(today.getFullYear(), month - 1, day);
    if (next < today) next = new Date(today.getFullYear() + 1, month - 1, day);
  }
  return Math.round((next.getTime() - today.getTime()) / DAY_MS);
}

const threeDigits = (n: number) => String(n).padStart(3, '0');

export function setUpUpcomingBoard() {
  const board = document.querySelector<HTMLElement>('.upcoming-board');
  if (!board) return;
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  const rows = Array.from(board.querySelectorAll<HTMLElement>('.upcoming-board__row')).map((row) => {
    const counter = row.querySelector<HTMLElement>('.upcoming-board__days')!;
    const days = daysUntil(counter.dataset.due!, today);
    counter.textContent = threeDigits(days);
    return { row, counter, days };
  });

  rows
    .sort((a, b) => a.days - b.days)
    .forEach(({ row }, index) => {
      row.style.setProperty('--row-index', String(index));
      row.parentElement!.appendChild(row);
    });

  if (!prefersReducedMotion) rows.forEach(({ counter }) => rollTo(counter, '000'));
  revealWhenVisible(board, () => rows.forEach(({ counter, days }) => rollTo(counter, threeDigits(days))));
}
