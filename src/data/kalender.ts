import { kommendeKandidaten, type Termin } from './termine';

// Erzeugt Kalenderdateien (.ics) für einzelne oder alle Termine.
const tag = (iso: string, plus = 0) => {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + plus);
  return d.toISOString().slice(0, 10).replaceAll('-', '');
};
const maskiert = (text: string) => text.replace(/[\\,;]/g, '\\$&');

export const kurzname = (text: string) =>
  text.toLowerCase().replaceAll('ä', 'ae').replaceAll('ö', 'oe').replaceAll('ü', 'ue').replaceAll('ß', 'ss').replace(/[^a-z0-9]+/g, '-');

/** Adresse der Kalenderdatei für einen Termin oder mehrere zusammengehörige Termine. */
export const icsPfad = (liste: Termin[]) => `/kalender/${liste.map((t) => kurzname(t.titel)).join('-')}-${liste[0].datum.slice(0, 4)}.ics`;

export function ics(liste: Termin[]) {
  const stempel = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const zeilen = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Amitie-Club Alleshausen//Termine//DE',
    'CALSCALE:GREGORIAN',
    'X-WR-CALNAME:Amitié-Club Alleshausen',
    ...liste.flatMap((t) => [
      'BEGIN:VEVENT',
      `UID:${t.datum}-${kurzname(t.titel)}@amitie-club.de`,
      `DTSTAMP:${stempel}`,
      `DTSTART;VALUE=DATE:${tag(t.datum)}`,
      `DTEND;VALUE=DATE:${tag(t.bis ?? t.datum, 1)}`,
      `SUMMARY:${maskiert(t.titel + (t.uhrzeit ? ` (${t.uhrzeit})` : ''))}`,
      `LOCATION:${maskiert([t.ort, 'Alleshausen'].filter(Boolean).join(', '))}`,
      'END:VEVENT',
    ]),
    'END:VCALENDAR',
    '',
  ];
  return new Response(zeilen.join('\r\n'), { headers: { 'Content-Type': 'text/calendar; charset=utf-8' } });
}

/** Alle Termine, die beim Bauen der Seite noch nicht vorbei sind. */
export function kommendeTermine() {
  const heute = new Date().toISOString().slice(0, 10);
  return kommendeKandidaten().filter((t) => (t.bis ?? t.datum) >= heute);
}

/** Kommende Termine zu den Titeln einer Veranstaltung, je Jahr zusammengefasst. */
export function ausgaben(titel: string[]) {
  const jahre = new Map<string, Termin[]>();
  for (const t of kommendeTermine().filter((t) => titel.includes(t.titel))) {
    const jahr = t.datum.slice(0, 4);
    jahre.set(jahr, [...(jahre.get(jahr) ?? []), t]);
  }
  return [...jahre.values()];
}
