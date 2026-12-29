import { alleTermine, type Termin } from './termine';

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
      `SUMMARY:${maskiert(t.titel + (t.uhrzeit ? ` (${t.uhrzeit})` : '') + (t.vorlaeufig ? ' (voraussichtlich)' : ''))}`,
      `LOCATION:${maskiert([t.ort, 'Alleshausen'].filter(Boolean).join(', '))}`,
      'END:VEVENT',
    ]),
    'END:VCALENDAR',
    '',
  ];
  return new Response(zeilen.join('\r\n'), { headers: { 'Content-Type': 'text/calendar; charset=utf-8' } });
}

const ende = (t: Termin) => t.bis ?? t.datum;

/** Alle Termine, die beim Bauen der Seite noch nicht vorbei sind, auch die ungewissen. */
export function kommendeTermine() {
  const heute = new Date().toISOString().slice(0, 10);
  return alleTermine.filter((t) => ende(t) >= heute);
}

/** Von jedem Fest nur der nächste Termin. Ist er ungewiss, fehlt das Fest. */
export function jeEinmal(heute: string) {
  const offen = alleTermine.filter((t) => ende(t) >= heute);
  return offen.filter((t, i) => !t.ungewiss && offen.findIndex((x) => x.titel === t.titel) === i);
}

/** Tage, nach denen sich „alle Termine“ ändert. Zu jedem gibt es eine Kalenderdatei /kalender/alle-<Tag>.ics. */
export const wechseltage = () => [...new Set(kommendeTermine().map(ende))].sort();

/** Kommende Termine zu den Titeln einer Veranstaltung, je Jahr zusammengefasst. */
export function ausgaben(titel: string[]) {
  const jahre = new Map<string, Termin[]>();
  for (const t of kommendeTermine().filter((t) => titel.includes(t.titel))) {
    const jahr = t.datum.slice(0, 4);
    jahre.set(jahr, [...(jahre.get(jahr) ?? []), t]);
  }
  return [...jahre.values()].map((liste) => ({ liste, beginn: liste[0].datum, ende: ende(liste[liste.length - 1]), ungewiss: liste.some((t) => t.ungewiss) }));
}
