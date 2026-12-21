// Reihenfolge und Breite der Veranstaltungskacheln. Wird beim Bauen und noch
// einmal im Browser benutzt, damit die nächste Veranstaltung immer vorne steht.

/** Datum der nächsten Ausgabe; ohne kommenden Termin ganz ans Ende. */
export const naechstesDatum = (enden: string[], heute: string) => enden.filter((e) => e >= heute).sort()[0] ?? '9999';

/** Für jede Kachel: Darf sie zwei Spalten einnehmen, ohne eine Lücke in der Reihe zu lassen? */
export function doppeltBreit(wuensche: boolean[], spalten: number) {
  let belegt = 0;
  return wuensche.map((breit) => {
    const doppelt = breit && spalten - belegt >= 2;
    belegt = (belegt + (doppelt ? 2 : 1)) % spalten;
    return doppelt;
  });
}
