// 02 Quick add: a sentence is typed out, the words that mean something are underlined, and each
// fills its field. Cycles through the examples until the visitor picks one.
import type { QuickAddExample, QuickAddField } from '../../i18n/en';
import { prefersReducedMotion, wait } from '../motion';
import { revealWhenVisible } from '../reveal';

const FIELD_ORDER: QuickAddField[] = ['what', 'when', 'repeats'];
const CYCLE_MS = 6500;

const escapeHtml = (text: string) =>
  text.replace(/[&<>"]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[char]!);

const plainSentence = (example: QuickAddExample) =>
  example.parts.map((part) => (typeof part === 'string' ? part : part[0])).join('');

const markedUpSentence = (example: QuickAddExample) =>
  example.parts
    .map((part) =>
      typeof part === 'string'
        ? escapeHtml(part).replace(/ /g, ' ')
        : `<span class="quick-add__token">${escapeHtml(part[0])}</span>`,
    )
    .join('');

export function setUpQuickAdd() {
  const panel = document.querySelector<HTMLElement>('.quick-add');
  if (!panel) return;
  const examples = JSON.parse(panel.dataset.examples!) as QuickAddExample[];
  const typed = panel.querySelector<HTMLElement>('.quick-add__typed')!;
  const fields = Object.fromEntries(
    FIELD_ORDER.map((name) => [name, panel.querySelector<HTMLElement>(`[data-field="${name}"]`)!]),
  ) as Record<QuickAddField, HTMLElement>;
  const buttons = Array.from(document.querySelectorAll<HTMLButtonElement>('.example-lines__button'));

  let run = 0;
  let current = 0;
  let cycle: ReturnType<typeof setInterval> | undefined;
  let visitorPicked = false;

  const fill = (field: HTMLElement, value: string) =>
    (field.innerHTML = `<span class="quick-add__filled">${escapeHtml(value)}</span>`);

  async function show(index: number) {
    const thisRun = ++run;
    const stillCurrent = () => thisRun === run;
    current = index;
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
    const example = examples[index];

    if (prefersReducedMotion) {
      typed.innerHTML = markedUpSentence(example);
      typed.querySelectorAll('.quick-add__token').forEach((token) => token.classList.add('is-matched'));
      FIELD_ORDER.forEach((name, i) => (fields[name].textContent = example.fields[i]));
      return;
    }

    // clear the form and type the sentence out
    FIELD_ORDER.forEach((name) => (fields[name].innerHTML = '<span class="quick-add__empty">&#8212;</span>'));
    const text = plainSentence(example);
    typed.textContent = '';
    for (let length = 1; length <= text.length; length++) {
      if (!stillCurrent()) return;
      typed.textContent = text.slice(0, length);
      await wait(length === 1 ? 120 : 38 + Math.random() * 40);
    }
    await wait(260);
    if (!stillCurrent()) return;

    // underline each meaningful word, and fill the field it belongs to
    typed.innerHTML = markedUpSentence(example);
    const tokens = typed.querySelectorAll('.quick-add__token');
    const tokenFields = example.parts.filter((part) => typeof part !== 'string').map((part) => part[1]);
    for (let i = 0; i < tokens.length; i++) {
      if (!stillCurrent()) return;
      tokens[i].classList.add('is-matched');
      const field = tokenFields[i];
      fill(fields[field], example.fields[FIELD_ORDER.indexOf(field)]);
      await wait(280);
    }

    // a field no word filled is inferred (an alarm with no repeat happens once)
    FIELD_ORDER.forEach((name, i) => {
      if (fields[name].querySelector('.quick-add__empty')) fill(fields[name], example.fields[i]);
    });
  }

  buttons.forEach((button, index) =>
    button.addEventListener('click', () => {
      visitorPicked = true;
      clearInterval(cycle);
      show(index);
    }),
  );

  revealWhenVisible(panel, () => {
    show(0);
    if (prefersReducedMotion) return;
    cycle = setInterval(() => {
      if (!visitorPicked && document.visibilityState === 'visible') show((current + 1) % examples.length);
    }, CYCLE_MS);
  });
}
