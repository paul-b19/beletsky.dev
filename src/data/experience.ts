const experienceBaseline = { year: 2026, years: 15 };

export function experienceYears(year = new Date().getUTCFullYear()) {
  return experienceBaseline.years + (year - experienceBaseline.year);
}

export function formatExperienceSummary(template: string, years: number) {
  return template.replace('{years}', String(years));
}
