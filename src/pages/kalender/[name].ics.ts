import type { APIRoute } from 'astro';
import { ausgaben, ics, icsPfad, jeEinmal, kommendeTermine, wechseltage } from '../../data/kalender';
import { veranstaltungen } from '../../data/veranstaltungen';
import type { Termin } from '../../data/termine';

// Eine Kalenderdatei je Termin und je Veranstaltung mit mehreren Tagen, dazu
// „alle Termine“ für jeden Zeitpunkt, ab dem ein Fest weiterrückt.
export function getStaticPaths() {
  const dateien = new Map<string, Termin[]>();
  const listen = [...kommendeTermine().filter((t) => !t.ungewiss).map((t) => [t]), ...veranstaltungen.flatMap((v) => ausgaben(v.termine).filter((a) => !a.ungewiss).map((a) => a.liste))];
  for (const liste of listen) dateien.set(icsPfad(liste).replace('/kalender/', '').replace('.ics', ''), liste);
  for (const tag of wechseltage()) dateien.set(`alle-${tag}`, jeEinmal(tag));
  return [...dateien].map(([name, liste]) => ({ params: { name }, props: { liste } }));
}

export const GET: APIRoute = ({ props }) => ics(props.liste);
