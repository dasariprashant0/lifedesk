// Numbers that roll like the counter in a ticket machine. The real value sits in a visually
// hidden span for screen readers; the rolling digits are aria-hidden.
import { prefersReducedMotion } from './motion';

type OdometerElement = HTMLElement & { odometerValue?: string };

const isDigit = (char: string) => /\d/.test(char);

/**
 * Show `value` in `element`. The first call builds the digit strips, starting from `startFrom`
 * when given (same length as `value`). Later calls with the same length roll the strips.
 */
export function rollTo(element: HTMLElement, value: string, startFrom?: string) {
  const odometer = element as OdometerElement;
  if (prefersReducedMotion) {
    element.textContent = value;
    return;
  }

  const current = odometer.odometerValue;
  if (!current || current.length !== value.length) {
    const start = startFrom && startFrom.length === value.length ? startFrom : value;
    let html = `<span class="visually-hidden">${value}</span><span class="odometer" aria-hidden="true">`;
    let digitIndex = 0;
    for (let i = 0; i < value.length; i++) {
      if (isDigit(value[i])) {
        const digit = isDigit(start[i]) ? start[i] : '0';
        html += `<span class="odometer__digit"><span class="odometer__strip" style="--digit:${digit};--digit-index:${digitIndex++}">`;
        for (let d = 0; d < 10; d++) html += `<span>${d}</span>`;
        html += '</span></span>';
      } else {
        html += `<span class="odometer__char">${value[i]}</span>`;
      }
    }
    element.innerHTML = html + '</span>';
    odometer.odometerValue = start;
    return;
  }

  const strips = element.querySelectorAll<HTMLElement>('.odometer__strip');
  let stripIndex = 0;
  for (const char of value) {
    if (isDigit(char)) strips[stripIndex++].style.setProperty('--digit', char);
  }
  element.querySelector('.visually-hidden')!.textContent = value;
  odometer.odometerValue = value;
}

/** Money with two decimals and thousands separators: 2400 -> "2,400.00". */
export const formatMoney = (amount: number) =>
  amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
