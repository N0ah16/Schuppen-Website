// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';

// Alte Wix-Adressen leiten auf die neuen Seiten weiter, damit Links und
// Suchmaschinen-Einträge weiter funktionieren.
// Die früheren Terminseiten sind jetzt der Kalender unter „Veranstaltungen“.
const alteJahre = Object.fromEntries(
  Array.from({ length: 10 }, (_, i) => 2017 + i).flatMap((jahr) => [`/${jahr}`, `/termine/${jahr}`]).concat('/termine', '/termine/2027').map((alt) => [alt, '/veranstaltungen#termine']),
);

export default defineConfig({
  site: 'https://www.amitie-club.de',
  trailingSlash: 'ignore',
  integrations: [sitemap({ filter: (url) => !['/mitglieder', '/danke', '/stehtische/verwaltung'].some((teil) => url.includes(teil)) })],
  vite: {
    plugins: [tailwindcss()],
  },
  redirects: {
    '/aeffles-fescht': '/veranstaltungen/aeffles-fescht',
    '/maibaumstellen': '/veranstaltungen/maibaumstellen',
    '/ausbildungsmesse': '/veranstaltungen/ausbildungsmesse',
    '/jubilaeumswochende': '/veranstaltungen/festwochenende-2022',
    '/sponsoren-festwochenende': '/veranstaltungen/festwochenende-2022#sponsoren',
    '/member-area': '/mitglieder',
    '/member-data': '/mitglieder',
    ...alteJahre,
  },
});
