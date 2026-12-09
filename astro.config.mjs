import { defineConfig } from 'astro/config';

export default defineConfig({
  site: process.env.SITE_ORIGIN || 'https://beletsky.dev',
  base: process.env.SITE_BASE || '/',
  trailingSlash: 'always',
  output: 'static',
});
