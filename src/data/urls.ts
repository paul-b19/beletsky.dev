import type { Locale } from './resume';

export const base = import.meta.env.BASE_URL.replace(/\/$/, '');
export const localUrl = (path = '') => `${base}/${path}`;
export const localeUrl = (locale: Locale) => localUrl(locale === 'es' ? 'es/' : '');
export const noindex = process.env.SITE_PREVIEW === 'true' || !!base;
