// Stehtischverleih: Bestand, Preise und Rechenregeln. Seite, Verwaltung und
// Netlify Function benutzen dieselben Werte (deshalb .mjs statt .ts).

/** So viele Stehtische (und Hussen) gibt es. */
export const BESTAND = 20;

/** Mietpreise in Euro je Stück, inklusive Mehrwertsteuer. */
export const PREISE = { tisch: 8, husse: 6 };

/** Hier werden die Tische abgeholt (nicht die Vereinsadresse, die steht in site.ts). */
export const ABHOLORT = { strasse: 'Mayerfeld 16', plz: '88422', ort: 'Alleshausen' };

/** Kaution in Euro je nach Anzahl der Tische. Zu zahlen bei der Abholung. */
export const KAUTION = [
  { ab: 1, betrag: 20 },
  { ab: 5, betrag: 50 },
  { ab: 10, betrag: 100 },
];

/** Kaution für so viele Tische. */
export const kautionFuer = (tische) => KAUTION.findLast((k) => tische >= k.ab)?.betrag ?? 0;

/** So viele Kalendertage sind im Preis enthalten (4 = zum Beispiel Freitag bis Montag). */
export const MIETTAGE = 4;

/** So viele Monate im Voraus sind Anfragen möglich. */
export const MONATE_VORAUS = 18;

const TAG = 86_400_000;
const zahl = (iso) => Date.parse(`${iso}T00:00:00Z`);

/** Prüft, ob der Text ein echtes Datum im Format JJJJ-MM-TT ist. */
export const istDatum = (iso) => typeof iso === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(iso) && !Number.isNaN(zahl(iso)) && new Date(zahl(iso)).toISOString().slice(0, 10) === iso;

export const plusTage = (iso, tage) => new Date(zahl(iso) + tage * TAG).toISOString().slice(0, 10);

/** Kalendertage von der Abholung bis zur Rückgabe, beide mitgezählt. */
export const anzahlTage = (von, bis) => Math.round((zahl(bis) - zahl(von)) / TAG) + 1;

/** Wie viele Tische sind an diesem Tag angefragt und wie viele fest vergeben? */
export function belegungAm(iso, eintraege) {
  const summe = { angefragt: 0, vergeben: 0 };
  for (const e of eintraege) {
    if (e.von <= iso && iso <= e.bis) summe[e.vergeben ? 'vergeben' : 'angefragt'] += e.tische;
  }
  summe.vergeben = Math.min(summe.vergeben, BESTAND);
  return summe;
}

/** Höchste Belegung an einem Tag innerhalb des Zeitraums. */
export function belegungImZeitraum(von, bis, eintraege) {
  const hoechste = { angefragt: 0, vergeben: 0 };
  for (let tag = von; tag <= bis; tag = plusTage(tag, 1)) {
    const b = belegungAm(tag, eintraege);
    hoechste.angefragt = Math.max(hoechste.angefragt, b.angefragt);
    hoechste.vergeben = Math.max(hoechste.vergeben, b.vergeben);
  }
  return hoechste;
}
