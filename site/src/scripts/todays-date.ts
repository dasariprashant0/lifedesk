// The header dateline shows today's date in the page's language, like a newspaper masthead.
export function showTodaysDate() {
  const element = document.querySelector<HTMLTimeElement>('time[data-today]');
  if (!element) return;
  const today = new Date();
  const locale = document.documentElement.lang === 'hi' ? 'hi-IN' : 'en-GB';
  element.dateTime = today.toISOString().slice(0, 10);
  element.textContent = today.toLocaleDateString(locale, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}
