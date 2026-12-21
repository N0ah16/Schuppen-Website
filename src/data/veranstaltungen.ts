import type { ImageMetadata } from 'astro';
import aeffles from '../assets/bilder/aeffles-fescht-2027.jpg';
import messe from '../assets/bilder/ausbildungsmesse-2027.jpg';
import maibaum from '../assets/bilder/maibaumstellen.jpg';

export type Kategorie = 'Tradition' | 'Party' | 'Für die Region';

export type Veranstaltung = {
  titel: string;
  wann: string;
  kategorie: Kategorie;
  text: string;
  /** Bildbeschreibung bzw. Text auf dem Platzhalter */
  bild: string;
  foto?: ImageMetadata;
  /** Bild ganz zeigen statt zuschneiden, z. B. bei breiten Postern */
  ganz?: boolean;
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
    bild: 'Geschmückter Maibaum in Alleshausen vor blauem Abendhimmel',
    foto: maibaum,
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
    bild: 'Poster Äffles-Fescht am 8. Oktober 2027',
    foto: aeffles,
    href: '/veranstaltungen/aeffles-fescht',
    cta: 'Alle Infos',
  },
  {
    titel: 'Ausbildungsmesse',
    wann: 'Anfang November',
    kategorie: 'Für die Region',
    text: 'Seit 2012: „Arbeit ist Zukunft – informiere dich jetzt!“ im Campus im Grünen.',
    bild: 'Poster Ausbildungsmesse am 12. November 2027',
    foto: messe,
    ganz: true,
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
