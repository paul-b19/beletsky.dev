import { expect, it } from 'vitest';
import { experienceYears, formatExperienceSummary } from '../src/data/experience';
import { resumes } from '../src/data/resume';
import { formatStatusExperience } from '../src/data/ui';

it.each([
  [2025, 14],
  [2026, 15],
  [2027, 16],
  [2028, 17],
])('calculates the combined experience in %i', (year, years) => {
  expect(experienceYears(year)).toBe(years);
});

it('keeps the localized summary and status wording', () => {
  const years = experienceYears(2027);
  expect(formatExperienceSummary(resumes.en.summary, years)).toContain('with 16+ years of combined experience');
  expect(formatExperienceSummary(resumes.es.summary, years)).toContain('con más de 16 años de experiencia combinada');
  expect(formatStatusExperience('en', years)).toBe('16+ years');
  expect(formatStatusExperience('es', years)).toBe('más de 16 años');
});
