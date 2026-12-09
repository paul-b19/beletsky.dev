import { z } from 'zod';
import en from '../../content/resume.en.json';
import es from '../../content/resume.es.json';

const label = z.string().trim().min(1);
const id = z.string().regex(/^[a-z]+(?:-[a-z]+)*$/);
const date = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/);
const web = z.url({ protocol: /^https$/ });
export const resumeSchema = z.object({
  locale: z.enum(['en', 'es']),
  name: label,
  headline: label,
  tagline: label,
  location: label,
  engineeringSince: label,
  summary: label.includes('{years}'),
  contact: z.object({ email: z.email(), github: web, linkedin: web }),
  experience: z.array(z.object({
    id, company: label, start: date, end: date.nullable(), location: label,
    url: web.nullable(), role: label, kind: z.enum(['employment', 'training']),
    achievements: z.array(label).min(1),
  })).length(8),
  skills: z.array(z.object({
    id, title: label, groups: z.array(z.object({ id, title: label, items: z.array(label).min(1) })).min(1),
  })).length(4),
  education: z.array(z.object({ id, title: label, institution: label, start: date, end: date })).min(1),
  certifications: z.array(z.object({ id, title: label, issuer: label, year: z.string().regex(/^\d{4}$/) })).min(1),
  languages: z.array(z.object({ id, name: label, level: label })).min(1),
});
export type Resume = z.infer<typeof resumeSchema>;
export type Locale = Resume['locale'];
export const resumes = { en: resumeSchema.parse(en), es: resumeSchema.parse(es) };
