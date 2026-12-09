import { expect, it } from 'vitest';
import { resumes, resumeSchema, type Resume } from '../src/data/resume';

function structure(resume: Resume) {
  return {
    contact: resume.contact,
    experience: resume.experience.map(({ id, start, end, kind, url, achievements }) => ({ id, start, end, kind, url, claims: achievements.length })),
    skills: resume.skills.map(({ id, groups }) => ({ id, groups: groups.map(group => [group.id, group.items.length]) })),
    education: resume.education.map(({ id, start, end }) => ({ id, start, end })),
    certifications: resume.certifications.map(({ id, year }) => ({ id, year })),
    languages: resume.languages.map(({ id }) => id),
  };
}

it('preserves bilingual IDs, dates, categories, links and claim counts', () => {
  const { en, es } = resumes;
  expect(structure(en)).toEqual(structure(es));
  expect(en.locale).toBe('en');
  expect(es.locale).toBe('es');
  expect(en.experience.map(({ id }) => id)).toEqual(['nyss', 'front-row', 'skilljar', 'spotter', 'flatiron', 'big-apple', 'itechart', 'nikovila']);
  expect(en.experience.find(job => job.id === 'front-row')).toMatchObject({ start: '2024-07', end: '2024-12' });
  expect(en.experience.find(job => job.id === 'flatiron')).toMatchObject({ start: '2019-10', end: '2020-02', kind: 'training' });
});

it('rejects malformed résumé data', () => {
  const invalid = { ...resumes.en, contact: { ...resumes.en.contact, github: 'javascript:alert(1)' } };
  expect(resumeSchema.safeParse(invalid).success).toBe(false);
});
