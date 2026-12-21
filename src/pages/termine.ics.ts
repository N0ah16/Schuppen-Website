import type { APIRoute } from 'astro';
import { termine, jahre } from '../data/termine';

// Kalenderdatei mit allen Terminen der letzten beiden Jahre zum Abonnieren.
const tag = (iso: string, plus = 0) => {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + plus);
  return d.toISOString().slice(0, 10).replaceAll('-', '');
};

export const GET: APIRoute = () => {
  const stempel = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const events = jahre.slice(0, 2).flatMap((j) =>
    termine[j].map((t) =>
      [
        'BEGIN:VEVENT',
        `UID:${t.datum}-${t.titel.toLowerCase().replace(/[^a-z0-9]+/g, '-')}@amitie-club.de`,
        `DTSTAMP:${stempel}`,
        `DTSTART;VALUE=DATE:${tag(t.datum)}`,
        `DTEND;VALUE=DATE:${tag(t.bis ?? t.datum, 1)}`,
        `SUMMARY:${t.titel.replace(/[,;]/g, '\\$&')}`,
        `LOCATION:${(t.ort ? `${t.ort}, ` : '') + 'Alleshausen'}`.replace(/,/g, '\\,'),
        'END:VEVENT',
      ].join('\r\n'),
    ),
  );
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Amitie-Club Alleshausen//Termine//DE',
    'CALSCALE:GREGORIAN',
    'X-WR-CALNAME:Amitié-Club Alleshausen',
    ...events,
    'END:VCALENDAR',
  ].join('\r\n');
  return new Response(ics, { headers: { 'Content-Type': 'text/calendar; charset=utf-8' } });
};
