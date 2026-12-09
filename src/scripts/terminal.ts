import { ui, statusEntries } from '../data/ui';
import { experienceYears } from '../data/experience';
import type { Locale } from '../data/resume';
import { createBoot } from './boot';
import { completions, help, listPaths, parseCommand } from './commands';
import { appendBounded, CommandHistory, readStorage, reducedMotion, writeStorage } from './state';

export function initializeTerminal() {
  const locale: Locale = document.documentElement.lang === 'es' ? 'es' : 'en';
  const copy = ui[locale];
  const form = document.querySelector<HTMLFormElement>('#command-form')!;
  const input = document.querySelector<HTMLInputElement>('#command')!;
  const output = document.querySelector<HTMLElement>('#command-output')!;
  const announcement = document.querySelector<HTMLElement>('#command-announcement')!;
  const suggestions = document.querySelector<HTMLElement>('#command-suggestions')!;
  const dock = document.querySelector<HTMLElement>('#terminal')!;
  const sections = new Map([...document.querySelectorAll<HTMLDetailsElement>('details[data-path]')].map(section => [section.id, section]));
  const paths = [...sections.keys()];
  const history = new CommandHistory();
  const boot = createBoot(locale);
  let outputLines = [copy.tip];
  let pending: { text: string; timer: number; draft: string } | undefined;
  let printState: boolean[] | undefined;
  let restoringNavigation = false;
  let lastUnsupportedJoke = -1;

  function publish(lines: string[], spoken = lines.join(' ')) {
    outputLines = appendBounded(outputLines, lines, 100);
    output.replaceChildren(...outputLines.map(line => {
      const row = document.createElement('div');
      row.textContent = line;
      return row;
    }));
    output.scrollTop = output.scrollHeight;
    announcement.textContent = spoken;
  }

  function hashPath() {
    try { return decodeURIComponent(location.hash.slice(1)); } catch { return ''; }
  }

  function recordSections() {
    return { resumeOpen: paths.filter(path => sections.get(path)!.open) };
  }

  function updateHash(path: string, replace = false) {
    if (restoringNavigation) return;
    if (hashPath() === path) {
      window.history.replaceState(recordSections(), '');
      return;
    }
    const url = new URL(location.href);
    url.hash = path;
    if (replace) window.history.replaceState(recordSections(), '', url);
    else window.history.pushState(recordSections(), '', url);
  }

  function openPath(path: string) {
    let section = sections.get(path);
    while (section) {
      section.open = true;
      section = section.parentElement?.closest<HTMLDetailsElement>('details[data-path]') ?? undefined;
    }
  }

  function restoreHash() {
    const path = hashPath();
    if (sections.has(path)) openPath(path);
  }

  function sectionTitle(path: string) {
    return sections.get(path)?.querySelector('summary h2, summary h3')?.textContent?.trim() ?? path;
  }

  function dispatch(text: string, echo = true) {
    const command = parseCommand(text, paths);
    if (command.kind === 'empty') return;
    boot.finish();
    if (echo) history.add(text);
    const respond = (lines: string[]) => publish(echo ? [`$ ${text}`, ...lines] : lines, lines.join(' '));
    if (command.kind === 'egg') return respond([copy.eggs[command.index]]);
    if (command.kind === 'unsupported') {
      const jokes = copy.unsupportedJokes;
      let index = Math.floor(Math.random() * (jokes.length - Number(lastUnsupportedJoke >= 0)));
      if (lastUnsupportedJoke >= 0 && index >= lastUnsupportedJoke) index++;
      lastUnsupportedJoke = index;
      return respond([jokes[index], copy.unsupported]);
    }
    if (command.kind !== 'ordinary') return respond([command.kind === 'denied' ? copy.denied : copy.invalid]);

    const { verb, argument = '' } = command;
    switch (verb) {
      case 'help':
        return respond([help]);
      case 'status':
        return respond(statusEntries(locale, experienceYears()).map(([key, value]) => `${key}: ${value}`));
      case 'whoami':
        document.querySelector('#profile')?.scrollIntoView({ block: 'start' });
        return respond([document.querySelector('h1')?.textContent ?? '']);
      case 'ls':
      case 'tree':
        return respond(listPaths(paths, argument, verb === 'tree').map(path =>
          verb === 'tree' ? `${'  '.repeat(path.split('/').length - 1)}${path}` : path));
      case 'open':
      case 'cat':
      case 'cd':
        openPath(argument);
        updateHash(argument);
        if (verb === 'cd') sections.get(argument)?.scrollIntoView({ block: 'start' });
        return respond([verb === 'cat' ? sectionTitle(argument) : `${copy.opened} ${sectionTitle(argument)}`]);
      case 'close':
        sections.get(argument)!.open = false;
        const active = hashPath();
        updateHash(active === argument || active.startsWith(`${argument}/`) ? '' : active);
        return respond([`${copy.closed} ${sectionTitle(argument)}`]);
      case 'expand-all':
      case 'collapse-all':
        sections.forEach(section => { section.open = verb === 'expand-all'; });
        updateHash(verb === 'collapse-all' ? '' : hashPath());
        return respond([verb === 'expand-all' ? copy.expanded : copy.collapsed]);
      case 'clear':
        outputLines = [];
        return publish([], copy.cleared);
      case 'reboot':
        sections.forEach((section, path) => { section.open = path === 'about'; });
        updateHash('', true);
        history.clear();
        outputLines = [];
        publish([copy.tip], '');
        return boot.start();
      case 'lang': {
        if (argument === locale) return respond([copy.same]);
        const link = document.querySelector<HTMLAnchorElement>(`[data-command="lang ${argument}"]`)!;
        const destination = new URL(link.href);
        destination.hash = location.hash;
        writeStorage('resume-language-boot', `${argument}:${Date.now()}`);
        respond([copy.switching]);
        location.assign(destination);
        return;
      }
    }
  }

  function finishTyping() {
    if (!pending) return;
    const { text, timer, draft } = pending;
    window.clearInterval(timer);
    pending = undefined;
    input.value = draft;
    dispatch(text);
  }

  function typeCommand(getText: () => string) {
    finishTyping();
    boot.finish();
    hideSuggestions();
    const text = getText();
    if (reducedMotion()) return dispatch(text);
    const draft = input.value;
    input.value = '';
    let count = 0;
    const timer = window.setInterval(() => {
      input.value = text.slice(0, ++count);
      if (count === text.length) finishTyping();
    }, 25);
    pending = { text, timer, draft };
  }

  function hideSuggestions() {
    suggestions.hidden = true;
    suggestions.textContent = '';
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    finishTyping();
    const text = input.value;
    input.value = '';
    hideSuggestions();
    dispatch(text);
  });

  input.addEventListener('beforeinput', finishTyping);
  input.addEventListener('input', () => {
    hideSuggestions();
    history.resetNavigation();
  });
  input.addEventListener('keydown', event => {
    if (event.isComposing) return;
    if (event.key === 'Escape') return hideSuggestions();
    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault();
      finishTyping();
      hideSuggestions();
      input.value = history.move(event.key === 'ArrowUp' ? -1 : 1, input.value);
    }
    if (event.key !== 'Tab' || event.shiftKey) return;
    finishTyping();
    const matches = completions(input.value, paths);
    if (!matches.length || (matches.length === 1 && matches[0] === input.value)) return;
    // A second Tab dismisses the list and leaves the input.
    if (!suggestions.hidden) return hideSuggestions();
    event.preventDefault();
    if (matches.length === 1) input.value = matches[0];
    else {
      suggestions.textContent = matches.join(' · ');
      suggestions.hidden = false;
    }
    announcement.textContent = `${copy.matches}: ${matches.join(', ')}`;
  });
  input.addEventListener('blur', hideSuggestions);

  sections.forEach((section, path) => {
    section.querySelector(':scope > summary')?.addEventListener('click', event => {
      event.preventDefault();
      typeCommand(() => `${section.open ? 'close' : 'open'} ${path}`);
    });
  });
  document.querySelectorAll<HTMLAnchorElement>('[data-command]').forEach(link => {
    link.addEventListener('click', event => {
      if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      typeCommand(() => link.dataset.command!);
    });
  });

  window.addEventListener('popstate', event => {
    // Complete the pending command without creating an entry during traversal.
    restoringNavigation = true;
    finishTyping();
    restoringNavigation = false;
    const open = event.state?.resumeOpen;
    if (Array.isArray(open)) sections.forEach((section, path) => { section.open = open.includes(path); });
    restoreHash();
  });
  window.addEventListener('hashchange', restoreHash);
  restoreHash();
  window.history.replaceState(recordSections(), '');

  document.querySelectorAll<HTMLButtonElement>('[data-print-resume]').forEach(button => {
    button.hidden = false;
    button.addEventListener('click', () => window.print());
  });
  window.addEventListener('beforeprint', () => {
    if (printState) return;
    boot.finish();
    printState = [...sections.values()].map(section => section.open);
    sections.forEach(section => { section.open = true; });
  });
  window.addEventListener('afterprint', () => {
    if (!printState) return;
    [...sections.values()].forEach((section, index) => { section.open = printState![index]; });
    printState = undefined;
  });

  document.querySelector('.skip-link')?.addEventListener('click', boot.finish);
  dock.hidden = false;
  const dockSize = new ResizeObserver(() => {
    if (!dock.hidden) document.documentElement.style.setProperty('--dock-room', `${dock.offsetHeight}px`);
  });
  dockSize.observe(dock);
  document.body.classList.add('has-dock');
  const marker = readStorage('resume-language-boot');
  writeStorage('resume-language-boot', null);
  const [target, time] = marker?.split(':') ?? [];
  const switching = target === locale && Date.now() - Number(time) < 10_000;
  boot.start(switching, sections.get(hashPath()));
}
