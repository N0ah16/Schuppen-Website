// Wann finden die Feste statt? Aus diesen Regeln entstehen die Termine der
// kommenden Jahre von selbst. Ein Eintrag in termine.ts geht immer vor.
import type { Termin } from './termine';

const iso = (d: Date) => d.toISOString().slice(0, 10);
const tag = (jahr: number, monat: number, t: number) => new Date(Date.UTC(jahr, monat - 1, t));
const plus = (d: Date, tage: number) => new Date(d.getTime() + tage * 86_400_000);
/** Erster gewünschter Wochentag (0 = Sonntag) ab diesem Datum. */
const naechster = (d: Date, wochentag: number) => plus(d, (wochentag - d.getUTCDay() + 7) % 7);

/** Ostersonntag nach der Gaußschen Osterformel (gregorianisch). */
export function ostern(jahr: number) {
  const a = jahr % 19, b = Math.floor(jahr / 100), c = jahr % 100;
  const g = Math.floor((8 * b + 13) / 25);
  const h = (19 * a + b - Math.floor(b / 4) - g + 15) % 30;
  const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const n = h + l - 7 * m + 114;
  return tag(jahr, Math.floor(n / 31), (n % 31) + 1);
}

/** Samstag, der dem 1. August am nächsten liegt. */
const sommerfest = (jahr: number) => naechster(tag(jahr, 7, 29), 6);
/** 2022, 2027, 2032 …: Dann fallen Cocktailparty und Dorfhockete normalerweise aus. */
const jubilaeumsjahr = (jahr: number) => jahr % 5 === 2;

type Regel = {
  titel: string;
  datum: (jahr: number) => Date;
  uhrzeit?: string;
  ort?: string;
  /** Das Datum kann sich noch ändern: Die Website zeigt „Voraussichtlich“ davor. */
  vorlaeufig?: boolean;
  ungewiss?: (jahr: number) => boolean;
};

export const regeln: Regel[] = [
  // Sonntag nach Aschermittwoch = sechs Wochen vor Ostern
  { titel: 'Ringpaschen', datum: (j) => plus(ostern(j), -42) },
  { titel: 'Maibaumstellen', datum: (j) => tag(j, 4, 30) },
  { titel: 'Cocktailparty', datum: sommerfest, uhrzeit: 'ab 20 Uhr', ort: 'Schuppen', vorlaeufig: true, ungewiss: jubilaeumsjahr },
  { titel: 'Dorfhockete', datum: (j) => plus(sommerfest(j), 1), uhrzeit: 'ab 10 Uhr', ort: 'Schuppen', vorlaeufig: true, ungewiss: jubilaeumsjahr },
  // Zweiter Freitag im Oktober
  { titel: 'Äffles-Fescht', datum: (j) => naechster(tag(j, 10, 8), 5), uhrzeit: 'ab 20 Uhr', ort: 'Federseehalle', vorlaeufig: true },
  // Freitag zwischen dem 6. und 12. November
  { titel: 'Ausbildungsmesse', datum: (j) => naechster(tag(j, 11, 6), 5), uhrzeit: '8 bis 15 Uhr', ort: 'Campus im Grünen', vorlaeufig: true },
  { titel: 'Irish Party mit Open Stage', datum: (j) => tag(j, 12, 26), ort: 'Schuppen' },
];

/** Termine eines Jahres nach den Regeln, ohne die Feste, die schon eingetragen sind. */
export function nachRegeln(jahr: number, eingetragen: string[]): Termin[] {
  return regeln
    .filter((r) => !eingetragen.includes(r.titel))
    .map((r) => ({ datum: iso(r.datum(jahr)), titel: r.titel, uhrzeit: r.uhrzeit, ort: r.ort, vorlaeufig: r.vorlaeufig, ungewiss: r.ungewiss?.(jahr) || undefined }));
}
