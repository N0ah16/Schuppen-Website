// Baut aus dem Jahreskalender der Mitglieder abonnierbare Kalender (.ics),
// einen für alles und einen je Kategorie. Google übernimmt keine Farben aus
// solchen Kalendern, deshalb trägt der Gesamtkalender ein Zeichen vor dem Titel.
const ARTEN = {
  veranstaltungen: { art: 'v', name: 'Veranstaltungen', farbe: '#1C6B49', css: 'seagreen', zeichen: '🟢' },
  aufbau: { art: 'a', name: 'Auf- und Abbau', farbe: '#1D1C19', css: 'black', zeichen: '⚫' },
  geburtstage: { art: 'g', name: 'Geburtstage', farbe: '#2F5FA8', css: 'steelblue', zeichen: '🎂' },
  feiertage: { art: 'f', name: 'Feiertage', farbe: '#F4C4B4', css: 'lightpink', zeichen: '🔴' },
  sonstiges: { art: 's', name: 'Sonstiges', farbe: '#DCC48C', css: 'khaki', zeichen: '🟡' },
  ferien: { name: 'Schulferien', farbe: '#9A9A9A', css: 'gray' },
};

const KUERZEL = Object.values(ARTEN).map((a) => a.art).filter(Boolean);

const tag = (jahr, monatTag, plus = 0) => {
  const d = new Date(`${jahr}-${monatTag}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + plus);
  return d.toISOString().slice(0, 10).replaceAll('-', '');
};
const maskiert = (text) => text.replace(/[\\,;]/g, '\\$&');
const kennung = (text) => text.normalize('NFD').toLowerCase().replace(/[^a-z0-9]+/g, '');

function eintrag({ uid, von, bis, titel, art, stempel, mehr = [] }) {
  return ['BEGIN:VEVENT', `UID:${uid}@mitglieder.amitie-club.de`, `DTSTAMP:${stempel}`, `DTSTART;VALUE=DATE:${von}`, `DTEND;VALUE=DATE:${bis}`,
    `SUMMARY:${maskiert(titel)}`, `CATEGORIES:${art.name}`, `COLOR:${art.css}`, 'TRANSP:TRANSPARENT', ...mehr, 'END:VEVENT'];
}

/**
 * @param jahre Jahreskalender aus inhalt.mjs
 * @param was 'alle' oder ein Schlüssel aus ARTEN
 * @param einmalig Datei zum Importieren: ohne Vergangenes und ohne vorläufige Termine, weil sie sich nicht mehr ändert
 * @returns Text der Kalenderdatei oder undefined, wenn es den Kalender nicht gibt
 */
export function mitgliederKalender(jahre, was, einmalig = false) {
  const alle = was === 'alle';
  if (!alle && !Object.hasOwn(ARTEN, was)) return undefined;
  const stempel = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const heute = stempel.slice(0, 8);
  const zeilen = [];

  // Schulferien wären im Gesamtkalender wochenlange Balken, es gibt sie nur einzeln.
  if (was === 'ferien') {
    for (const { jahr, ferien } of jahre) {
      for (const [von, bis] of ferien) {
        if (einmalig && tag(jahr, bis) < heute) continue;
        zeilen.push(...eintrag({ uid: `ferien-${jahr}-${von}`, von: tag(jahr, von), bis: tag(jahr, bis, 1), titel: 'Schulferien', art: ARTEN.ferien, stempel }));
      }
    }
  }
  for (const [schluessel, art] of Object.entries(ARTEN)) {
    if (!art.art || (!alle && was !== schluessel)) continue;
    const zeichen = alle || schluessel === 'geburtstage' ? `${art.zeichen} ` : '';
    // Geburtstage wiederholen sich jährlich, es gilt die Liste des letzten Jahres.
    const quelle = schluessel === 'geburtstage' ? [{ jahr: jahre[0].jahr, tage: jahre[jahre.length - 1].tage }] : jahre;
    for (const { jahr, tage } of quelle) {
      for (const [datum, a, name, vorlaeufig] of tage) {
        // Unbekannte Kürzel zählen wie auf der Seite als „Sonstiges“.
        if ((KUERZEL.includes(a) ? a : 's') !== art.art) continue;
        const jaehrlich = a === 'g';
        if (einmalig && (vorlaeufig || (!jaehrlich && tag(jahr, datum) < heute))) continue;
        const titel = jaehrlich ? `Geburtstag ${name}` : `${name}${vorlaeufig ? ' (vorläufig)' : ''}`;
        zeilen.push(...eintrag({
          uid: `${jaehrlich ? 'geburtstag' : jahr}-${jaehrlich ? '' : `${datum}-`}${kennung(name)}`,
          von: tag(jahr, datum), bis: tag(jahr, datum, 1), titel: zeichen + titel, art, stempel,
          mehr: [jaehrlich && 'RRULE:FREQ=YEARLY', vorlaeufig && 'STATUS:TENTATIVE'].filter(Boolean),
        }));
      }
    }
  }
  const { name, farbe } = alle ? { name: 'Alle Termine', farbe: ARTEN.veranstaltungen.farbe } : ARTEN[was];
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Amitie-Club Alleshausen//Mitglieder//DE', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
    `X-WR-CALNAME:Amitié-Club: ${name}`, `X-APPLE-CALENDAR-COLOR:${farbe}`, 'X-WR-TIMEZONE:Europe/Berlin', 'REFRESH-INTERVAL;VALUE=DURATION:PT12H', 'X-PUBLISHED-TTL:PT12H',
    ...zeilen, 'END:VCALENDAR', ''].join('\r\n');
}
