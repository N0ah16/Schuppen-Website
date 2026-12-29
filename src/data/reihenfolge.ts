// Ordnet die Veranstaltungen nach Monaten. Wird beim Bauen und noch einmal im
// Browser benutzt, damit die nächste Veranstaltung immer oben steht.
const MONATE = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];

export type Zeitraum = { beginn: string; ende: string; ungewiss?: boolean };

/** Monat und Sortierwert der nächsten Ausgabe. Ohne kommenden Termin ganz unten. */
export function einordnen(ausgaben: Zeitraum[], heute: string) {
  const naechste = ausgaben.filter((a) => a.ende >= heute).sort((a, b) => a.beginn.localeCompare(b.beginn))[0];
  if (naechste && !naechste.ungewiss) return { wert: naechste.beginn, monat: MONATE[Number(naechste.beginn.slice(5, 7)) - 1], jahr: naechste.beginn.slice(0, 4) };
  return ausgaben.length && !naechste ? { wert: '9999', monat: 'Schon vorbei', jahr: '' } : { wert: '9998', monat: 'Noch offen', jahr: '' };
}
