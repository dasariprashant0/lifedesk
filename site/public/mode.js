// Humans / Robots switch. Robots swaps the page for its Markdown copy, the text agents and search engines read.
(() => {
  const sw = document.querySelector('.mode');
  if (!sw) return;
  const [human, robot] = sw.querySelectorAll('a');
  const main = document.querySelector('main');
  let view, text;

  const build = async () => {
    text = await (await fetch(robot.href, { headers: { accept: 'text/markdown' } })).text();
    view = document.createElement('section');
    view.className = 'md-view';
    view.setAttribute('aria-label', robot.textContent);
    const bar = document.createElement('div');
    bar.className = 'md-bar';
    const note = document.createElement('span');
    note.textContent = sw.dataset.note;
    const copy = document.createElement('button');
    copy.type = 'button';
    copy.textContent = sw.dataset.copy;
    copy.addEventListener('click', async () => {
      await navigator.clipboard.writeText(text);
      copy.textContent = sw.dataset.copied;
      setTimeout(() => (copy.textContent = sw.dataset.copy), 1600);
    });
    const raw = document.createElement('a');
    raw.href = robot.href;
    raw.textContent = sw.dataset.raw;
    bar.append(note, copy, raw);
    const pre = document.createElement('pre');
    pre.textContent = text;
    pre.tabIndex = 0;
    view.append(bar, pre);
    main.after(view);
  };

  const set = async (robots) => {
    if (robots && !view) {
      try {
        await build();
      } catch {
        location.href = robot.href;
        return;
      }
      view.hidden = true;
    }
    const swap = () => {
      main.hidden = robots;
      if (view) view.hidden = !robots;
      const [on, off] = robots ? [robot, human] : [human, robot];
      on.setAttribute('aria-current', 'true');
      off.removeAttribute('aria-current');
      document.documentElement.classList.toggle('robots', robots);
      history.replaceState(null, '', robots ? '#robots' : location.pathname + location.search);
    };
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (document.startViewTransition && !still && main.hidden !== robots) document.startViewTransition(swap);
    else swap();
  };

  robot.addEventListener('click', (e) => {
    e.preventDefault();
    set(true);
  });
  human.addEventListener('click', (e) => {
    e.preventDefault();
    set(false);
  });
  if (location.hash === '#robots') set(true);
})();
