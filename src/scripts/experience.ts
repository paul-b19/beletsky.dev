import { experienceYears, formatExperienceSummary } from '../data/experience';
import { formatStatusExperience } from '../data/ui';

export function initializeExperience() {
  const locale = document.documentElement.lang === 'es' ? 'es' : 'en';
  const summary = document.querySelector<HTMLElement>('[data-summary-template]')!;
  const template = summary.dataset.summaryTemplate!;
  const status = document.querySelector<HTMLElement>('[data-status-experience]')!;
  const descriptions = document.querySelectorAll<HTMLMetaElement>('meta[name="description"], meta[property="og:description"]');
  let lastYear: number | undefined;
  let timer: number | undefined;

  function refresh() {
    const now = new Date();
    const year = now.getUTCFullYear();
    if (year !== lastYear) {
      const years = experienceYears(year);
      const description = formatExperienceSummary(template, years);
      summary.textContent = description;
      status.textContent = formatStatusExperience(locale, years);
      descriptions.forEach(meta => { meta.content = description; });
      lastYear = year;
    }

    window.clearTimeout(timer);
    // Long delays must fit in the browser's signed 32-bit timeout.
    const nextYear = Date.UTC(year + 1, 0, 1);
    timer = window.setTimeout(refresh, Math.min(nextYear - now.getTime(), 2_147_483_647));
  }

  refresh();
  window.addEventListener('pageshow', refresh);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) refresh();
  });
  window.addEventListener('beforeprint', refresh);
}
