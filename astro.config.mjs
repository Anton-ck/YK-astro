// @ts-check
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  vite: {
    plugins: [tailwindcss()],
  },
  image: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'photo.photokovalenko.site',
      },
    ],
  },
  // site: 'https://Anton-ck.github.io',
  // base: 'YK-astro',
});
