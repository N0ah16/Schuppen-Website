// Terminlisten je Jahr. Neues Jahr: einfach einen Eintrag ergänzen.
// datum im Format JJJJ-MM-TT, bis = optionales Enddatum bei mehrtägigen Terminen.
export type Termin = { datum: string; bis?: string; titel: string; uhrzeit?: string; ort?: string };

export const termine: Record<number, Termin[]> = {
  2027: [
    { datum: '2027-02-28', titel: 'Ringpaschen' },
    { datum: '2027-04-30', titel: 'Maibaumstellen' },
    // Feierabendhockete: im Juni, siehe ohneDatum unten.
    { datum: '2027-07-31', titel: 'Cocktailparty', uhrzeit: 'ab 20 Uhr', ort: 'Schuppen' },
    { datum: '2027-08-01', titel: 'Dorfhockete', uhrzeit: 'ab 10 Uhr', ort: 'Schuppen' },
    { datum: '2027-10-08', titel: 'Äffles-Fescht', uhrzeit: 'ab 20 Uhr', ort: 'Federseehalle' },
    { datum: '2027-11-12', titel: 'Ausbildungsmesse', uhrzeit: '8 bis 15 Uhr', ort: 'Campus im Grünen' },
    { datum: '2027-12-26', titel: 'Irish Party mit Open Stage', ort: 'Schuppen' },
  ],
  2026: [
    { datum: '2026-02-22', titel: 'Ringpaschen' },
    { datum: '2026-04-03', titel: 'Jahreshauptversammlung' },
    { datum: '2026-04-30', titel: 'Maibaumstellen' },
    { datum: '2026-08-01', bis: '2026-08-02', titel: 'Dorfhockete' },
    { datum: '2026-10-09', titel: 'Äffles-Fescht', ort: 'Federseehalle' },
    { datum: '2026-11-06', titel: 'Ausbildungsmesse' },
    { datum: '2026-12-26', titel: 'Irish Party mit Open Stage', uhrzeit: '20 Uhr', ort: 'Schuppen' },
  ],
  2025: [
    { datum: '2025-03-09', titel: 'Ringpaschen' },
    { datum: '2025-04-18', titel: 'Jahreshauptversammlung' },
    { datum: '2025-04-30', titel: 'Maibaumstellen' },
    { datum: '2025-08-02', bis: '2025-08-03', titel: 'Dorfhockete' },
    { datum: '2025-10-11', titel: 'Äffles-Fescht', ort: 'Federseehalle' },
    { datum: '2025-11-07', titel: 'Ausbildungsmesse' },
    { datum: '2025-12-26', titel: 'Open Stage & Irish Party' },
  ],
  2022: [
    { datum: '2022-07-01', bis: '2022-07-03', titel: 'Jubiläums-Festwochenende' },
  ],
  2017: [
    { datum: '2017-06-30', bis: '2017-07-02', titel: 'Festwochenende' },
  ],
};

const jahre = Object.keys(termine)
  .map(Number)
  .sort((a, b) => b - a);

/** Jahre, die der Kalender unter „Veranstaltungen“ zeigt. */
export const kalenderJahre = [2026, 2027];

/** Geplante Termine, deren Tag noch nicht feststeht. Steht er fest, oben eintragen und hier löschen. */
export const ohneDatum = [{ jahr: 2027, monat: 6, titel: 'Feierabendhockete' }];

/** Nächster eingetragener Termin mit diesem Titel (oder der letzte, wenn keiner mehr kommt). */
export function terminFuer(titel: string) {
  const alle = kommendeKandidaten().filter((t) => t.titel === titel);
  const heute = new Date().toISOString().slice(0, 10);
  return alle.find((t) => (t.bis ?? t.datum) >= heute) ?? alle[alle.length - 1];
}

const MONATE = ['JAN', 'FEB', 'MÄR', 'APR', 'MAI', 'JUN', 'JUL', 'AUG', 'SEP', 'OKT', 'NOV', 'DEZ'];
const WOCHENTAGE = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];

export function formatiere(t: Termin) {
  const d = new Date(`${t.datum}T12:00:00`);
  const ende = t.bis ? new Date(`${t.bis}T12:00:00`) : undefined;
  const lang = d.toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric' });
  const langBis = ende?.toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric' });
  const langMitTag = langBis ? `${WOCHENTAGE[d.getDay()]}, ${d.getDate()}. bis ${langBis}` : `${WOCHENTAGE[d.getDay()]}, ${lang}`;
  return {
    tag: String(d.getDate()).padStart(2, '0'),
    monat: MONATE[d.getMonth()],
    wochentag: ende ? `${WOCHENTAGE[d.getDay()]} bis ${WOCHENTAGE[ende.getDay()]}` : WOCHENTAGE[d.getDay()],
    lang: langBis ? `${d.getDate()}. bis ${langBis}` : lang,
    langMitTag,
    zeile: [langMitTag, t.uhrzeit, t.ort ?? 'Alleshausen'].filter(Boolean).join(' · '),
    ende: t.bis ?? t.datum,
  };
}

/** Alle Termine aufsteigend sortiert; der „Nächster Termin“-Block sucht daraus den nächsten. */
export function kommendeKandidaten() {
  return jahre
    .flatMap((j) => termine[j])
    .sort((a, b) => a.datum.localeCompare(b.datum));
}
