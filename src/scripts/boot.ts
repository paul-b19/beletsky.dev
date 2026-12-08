import { ui } from '../data/ui';
import type { Locale } from '../data/resume';
import { reducedMotion } from './state';

export function createBoot(locale: Locale) {
  const boot = document.querySelector<HTMLElement>('#boot')!;
  const progress = document.querySelector<HTMLProgressElement>('#boot-progress')!;
  const lines = document.querySelector('#boot-lines')!;
  const announcement = document.querySelector('#boot-announcement')!;
  const skip = document.querySelector<HTMLButtonElement>('#skip-boot')!;
  const main = document.querySelector<HTMLElement>('#main')!;
  const footer = document.querySelector<HTMLElement>('footer')!;
  const terminal = document.querySelector<HTMLElement>('#terminal')!;
  const copy = ui[locale];
  let timers: number[] = [];
  let target: HTMLElement | undefined;

  function finish() {
    if (boot.hidden) return;
    timers.forEach(window.clearTimeout);
    timers = [];
    const restoreFocus = document.activeElement === skip;
    main.hidden = footer.hidden = terminal.hidden = false;
    boot.hidden = true;
    main.classList.add('revealed');
    announcement.textContent = copy.bootDone;
    if (restoreFocus) main.focus({ preventScroll: true });
    target?.scrollIntoView({ block: 'start' });
    target = undefined;
  }

  function start(switching = false, fragmentTarget?: HTMLElement) {
    finish();
    if (reducedMotion()) return;
    target = fragmentTarget;
    lines.replaceChildren();
    progress.value = 0;
    boot.dataset.mode = switching ? 'language' : 'initial';
    announcement.textContent = copy.boot;
    boot.hidden = false;
    main.classList.remove('revealed');
    // Keep a focused control visible on reboot.
    const preserveMain = main.contains(document.activeElement);
    main.hidden = footer.hidden = !preserveMain;
    if (!terminal.contains(document.activeElement)) terminal.hidden = true;
    const interval = switching ? 180 : 360;
    copy.bootLines.forEach((line, index) => {
      timers.push(window.setTimeout(() => {
        const item = document.createElement('li');
        item.textContent = line;
        lines.append(item);
        progress.value = index + 1;
      }, interval * index));
    });
    timers.push(window.setTimeout(finish, interval * copy.bootLines.length));
  }

  skip.addEventListener('click', finish);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !boot.hidden) finish();
  });
  return { start, finish };
}
