import type { APIRoute } from 'astro';
import { ausgaben, ics, icsPfad, kommendeTermine } from '../../data/kalender';
import { veranstaltungen } from '../../data/veranstaltungen';
import type { Termin } from '../../data/termine';

// Eine Kalenderdatei je Termin und je Veranstaltung mit mehreren Tagen.
export function getStaticPaths() {
  const dateien = new Map<string, Termin[]>();
  const listen = [...kommendeTermine().map((t) => [t]), ...veranstaltungen.flatMap((v) => ausgaben(v.termine))];
  for (const liste of listen) dateien.set(icsPfad(liste).replace('/kalender/', '').replace('.ics', ''), liste);
  return [...dateien].map(([name, liste]) => ({ params: { name }, props: { liste } }));
}

export const GET: APIRoute = ({ props }) => ics(props.liste);
