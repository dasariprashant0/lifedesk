// Humans / Robots switch. Robots swaps the page for its Markdown copy, the text that search engines
// and AI agents read. The Markdown view is built the first time it is asked for.
import { prefersReducedMotion } from './motion';

export function setUpViewModeSwitch() {
  const viewSwitch = document.querySelector<HTMLElement>('.view-mode-switch');
  const main = document.querySelector<HTMLElement>('main');
  const humansLink = viewSwitch?.querySelector<HTMLAnchorElement>('[data-view="humans"]');
  const robotsLink = viewSwitch?.querySelector<HTMLAnchorElement>('[data-view="robots"]');
  if (!viewSwitch || !main || !humansLink || !robotsLink) return;
  const labels = viewSwitch.dataset;

  let markdownView: HTMLElement | undefined;

  async function buildMarkdownView() {
    const response = await fetch(robotsLink!.href, { headers: { accept: 'text/markdown' } });
    if (!response.ok) throw new Error(`Markdown copy returned ${response.status}`);
    const markdown = await response.text();

    const view = document.createElement('section');
    view.className = 'markdown-view';
    view.setAttribute('aria-label', robotsLink!.textContent ?? '');

    const toolbar = document.createElement('div');
    toolbar.className = 'markdown-view__toolbar';

    const note = document.createElement('span');
    note.className = 'markdown-view__note';
    note.textContent = labels.note ?? '';

    const copyButton = document.createElement('button');
    copyButton.type = 'button';
    copyButton.className = 'markdown-view__copy';
    copyButton.textContent = labels.copy ?? '';
    copyButton.addEventListener('click', async () => {
      await navigator.clipboard.writeText(markdown);
      copyButton.textContent = labels.copied ?? '';
      setTimeout(() => (copyButton.textContent = labels.copy ?? ''), 1600);
    });

    const fileLink = document.createElement('a');
    fileLink.className = 'markdown-view__file-link';
    fileLink.href = robotsLink!.href;
    fileLink.textContent = labels.openFile ?? '';

    const text = document.createElement('pre');
    text.className = 'markdown-view__text';
    text.tabIndex = 0;
    text.textContent = markdown;

    toolbar.append(note, copyButton, fileLink);
    view.append(toolbar, text);
    view.hidden = true;
    main!.after(view);
    return view;
  }

  async function showRobots(robots: boolean) {
    if (robots && !markdownView) {
      try {
        markdownView = await buildMarkdownView();
      } catch {
        location.href = robotsLink!.href;
        return;
      }
    }

    const swap = () => {
      main!.hidden = robots;
      if (markdownView) markdownView.hidden = !robots;
      const [current, other] = robots ? [robotsLink!, humansLink!] : [humansLink!, robotsLink!];
      current.setAttribute('aria-current', 'true');
      other.removeAttribute('aria-current');
      document.documentElement.classList.toggle('is-robots-view', robots);
      history.replaceState(null, '', robots ? '#robots' : location.pathname + location.search);
    };

    if (document.startViewTransition && !prefersReducedMotion && main!.hidden !== robots) {
      document.startViewTransition(swap);
    } else {
      swap();
    }
  }

  robotsLink.addEventListener('click', (event) => {
    event.preventDefault();
    showRobots(true);
  });
  humansLink.addEventListener('click', (event) => {
    event.preventDefault();
    showRobots(false);
  });
  if (location.hash === '#robots') showRobots(true);
}
