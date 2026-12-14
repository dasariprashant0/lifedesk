// 01 The ledger: settle a row and the totals are worked out again.
import { prefersReducedMotion } from '../motion';
import { formatMoney, rollTo } from '../odometer';

export type Ledger = {
  element: HTMLElement;
  /** Rows that carry an amount or can be settled, in page order. */
  rows: HTMLElement[];
  recountTotals: () => void;
  /** Strike one line off once, to show how it works, unless the visitor already has. */
  demonstrateSettling: (delayMs: number) => void;
};

export function setUpLedger(): Ledger | undefined {
  const element = document.querySelector<HTMLElement>('.ledger');
  if (!element) return;
  const rows = Array.from(element.querySelectorAll<HTMLElement>('.ledger__row[data-kind]'));
  const dueTotal = element.querySelector<HTMLElement>('[data-total="due"]')!;
  const owedTotal = element.querySelector<HTMLElement>('[data-total="owed"]')!;
  const undoLabel = element.dataset.undoLabel ?? '';
  let visitorHasSettled = false;
  let demonstrated = false;

  function recountTotals() {
    let due = 0;
    let owed = 0;
    for (const row of rows) {
      // a settled row is done; an unfiled row hasn't reached the ledger yet
      if (row.classList.contains('is-settled') || row.classList.contains('is-unfiled')) continue;
      const amount = Number(row.dataset.amount) || 0;
      if (row.dataset.kind === 'due') due += amount;
      else if (row.dataset.kind === 'owed') owed += amount;
    }
    rollTo(dueTotal, formatMoney(due));
    rollTo(owedTotal, formatMoney(owed));
  }

  function setSettled(row: HTMLElement, settled: boolean) {
    const button = row.querySelector<HTMLButtonElement>('.ledger__settle')!;
    button.dataset.label ??= button.textContent?.trim() ?? '';
    row.classList.toggle('is-settled', settled);
    button.textContent = settled ? undoLabel : button.dataset.label;
    button.setAttribute('aria-pressed', String(settled));
    recountTotals();
  }

  for (const row of rows) {
    row.querySelector('.ledger__settle')?.addEventListener('click', () => {
      visitorHasSettled = true;
      setSettled(row, !row.classList.contains('is-settled'));
    });
  }

  rollTo(dueTotal, dueTotal.textContent!.trim());
  rollTo(owedTotal, owedTotal.textContent!.trim());

  function demonstrateSettling(delayMs: number) {
    if (prefersReducedMotion || demonstrated) return;
    demonstrated = true;
    setTimeout(() => {
      if (!visitorHasSettled) setSettled(rows[0], true);
    }, delayMs);
  }

  return { element, rows, recountTotals, demonstrateSettling };
}
