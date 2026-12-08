import type { APIRoute } from 'astro';
import { localUrl, noindex } from '../data/urls';

export const GET: APIRoute = ({ site }) => new Response(
  `User-agent: *\nAllow: /\n${noindex ? '' : `Sitemap: ${new URL(localUrl('sitemap.xml'), site)}\n`}`,
  { headers: { 'Content-Type': 'text/plain; charset=utf-8' } },
);
