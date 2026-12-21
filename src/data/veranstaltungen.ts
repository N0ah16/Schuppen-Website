export type Kategorie = 'Tradition' | 'Party' | 'Für die Region';

export type Veranstaltung = {
  titel: string;
  wann: string;
  kategorie: Kategorie;
  text: string;
  bild: string;
  href?: string;
  extern?: boolean;
  cta: string;
};

export const veranstaltungen: Veranstaltung[] = [
  {
    titel: 'Ringpaschen',
    wann: 'Februar / März',
    kategorie: 'Tradition',
    text: 'Der Auftakt ins Vereinsjahr.',
    bild: 'Foto Ringpaschen folgt',
    cta: 'Termin ansehen',
    href: '/termine',
  },
  {
    titel: 'Maibaumstellen',
    wann: '30. April',
    kategorie: 'Tradition',
    text: 'Maibaum vor Publikum, danach Maiwacht am Lagerfeuer. Die Backfrauen backen Speck- und Apfeldinnete im Steinofen.',
    bild: 'Foto: Maibaumstellen 2024',
    href: '/veranstaltungen/maibaumstellen',
    cta: 'Bilder & Einladung',
  },
  {
    titel: 'Cocktailparty',
    wann: 'Sommer',
    kategorie: 'Party',
    text: 'Cocktails und gute Musik im Sommer.',
    bild: 'Flyer: Cocktailparty 2026',
    cta: 'Infos folgen',
  },
  {
    titel: 'Dorfhockete',
    wann: 'Anfang August',
    kategorie: 'Tradition',
    text: 'Zwei Tage gemütliches Beisammensein mitten im Dorf.',
    bild: 'Flyer: Dorfhockete 2026',
    href: '/termine',
    cta: 'Termin ansehen',
  },
  {
    titel: 'Äffles-Fescht',
    wann: 'Anfang Oktober',
    kategorie: 'Party',
    text: 'DJs, vier Bars und Affen-Tänzer in der Federseehalle. Ab 16.',
    bild: 'Flyer: Äffles-Fescht',
    href: '/veranstaltungen/aeffles-fescht',
    cta: 'Alle Infos',
  },
  {
    titel: 'Ausbildungsmesse',
    wann: 'Anfang November',
    kategorie: 'Für die Region',
    text: 'Seit 2012: „Arbeit ist Zukunft – informiere dich jetzt!“ im Campus im Grünen.',
    bild: 'Flyer: Ausbildungsmesse',
    href: '/veranstaltungen/ausbildungsmesse',
    cta: 'Alle Infos',
  },
  {
    titel: 'Open Stage & Irish Party',
    wann: '26. Dezember',
    kategorie: 'Party',
    text: 'Offene Bühne für Musiker aus der Gegend, danach Irish Party.',
    bild: 'Foto Open Stage folgt',
    href: '/termine',
    cta: 'Termin ansehen',
  },
];

export const kategorien: Kategorie[] = ['Tradition', 'Party', 'Für die Region'];
