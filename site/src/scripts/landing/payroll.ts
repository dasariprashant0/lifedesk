// 04 Money: tap a day to mark it off; the deduction, the pay and the envelope are worked out again.
import { formatMoney, rollTo } from '../odometer';
import { markRevealDone, revealWhenVisible } from '../reveal';

/** Pay after days off and an advance. Days off are deducted at the monthly pay / days in month. */
export function netPay(monthlyPay: number, daysInMonth: number, daysOff: number, advance: number) {
  const deduction = Math.round((monthlyPay / daysInMonth) * daysOff * 100) / 100;
  return { deduction, net: monthlyPay - deduction - advance };
}

export function setUpPayroll() {
  const calendar = document.querySelector<HTMLElement>('.attendance-calendar');
  if (!calendar) return;
  const monthlyPay = Number(calendar.dataset.monthlyPay);
  const advance = Number(calendar.dataset.advance);
  const daysInMonth = Number(calendar.dataset.daysInMonth);
  const days = Array.from(calendar.querySelectorAll<HTMLButtonElement>('.attendance-calendar__day'));
  const daysOffCount = document.querySelector<HTMLElement>('[data-days-off]')!;
  const deductionAmount = document.querySelector<HTMLElement>('[data-deduction]')!;
  const netPayAmount = document.querySelector<HTMLElement>('[data-net-pay]')!;
  const envelopeAmount = document.querySelector<SVGTextElement>('[data-envelope-amount]');

  function recalculate() {
    const daysOff = days.filter((day) => day.getAttribute('aria-pressed') === 'true').length;
    const { deduction, net } = netPay(monthlyPay, daysInMonth, daysOff, advance);
    daysOffCount.textContent = String(daysOff);
    rollTo(deductionAmount, formatMoney(deduction));
    rollTo(netPayAmount, formatMoney(net));
    if (envelopeAmount) envelopeAmount.textContent = formatMoney(net);
  }

  for (const day of days) {
    day.addEventListener('click', () => {
      day.setAttribute('aria-pressed', String(day.getAttribute('aria-pressed') !== 'true'));
      recalculate();
    });
  }
  rollTo(deductionAmount, deductionAmount.textContent!.trim());
  rollTo(netPayAmount, netPayAmount.textContent!.trim());

  // the calendar fills in diagonally, from the top left corner
  Array.from(calendar.querySelector('.attendance-calendar__days')!.children).forEach((cell, i) =>
    (cell as HTMLElement).style.setProperty('--diagonal', String((i % 7) + Math.floor(i / 7))),
  );
  revealWhenVisible(calendar, () => markRevealDone(calendar, 1600));
}
