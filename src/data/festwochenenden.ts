// Programm der Jubiläums-Festwochenenden 2022 und 2027. Benutzt von den beiden
// Festseiten und vom Jubiläumsbereich auf der Startseite.
import type { ImageMetadata } from 'astro';
import kingRalf from '../assets/bilder/jubilaeum/king-ralf.jpg';
import lasershow from '../assets/bilder/jubilaeum/lasershow.jpg';
import party from '../assets/bilder/jubilaeum/party.jpg';
import djPult from '../assets/bilder/jubilaeum/dj-pult.jpg';

export type Festtag = {
  id: string;
  wochentag: string;
  tag: string;
  /** Überschrift im Programm */
  titel: string;
  untertitel?: string;
  /** Beschriftung der Karte in der Übersicht, wie auf dem Flyer */
  karte: { titel: string; zusatz?: string; stichworte: string[] };
  programm: [zeit: string, was: string][];
  specials?: string;
  link?: { href: string; label: string };
  fotos: { src: ImageMetadata; text: string }[];
};

const fotoKingRalf = { src: kingRalf, text: 'King Ralf spielt auf der Ladefläche eines alten Pick-ups, daneben eine große 50 aus Vereinsfotos' };
const fotoParty = { src: party, text: 'Volles Festzelt in rotem und blauem Licht mit Laserstrahlen über der Menge' };
const fotoDjPult = { src: djPult, text: 'Blick vom DJ-Pult auf das Publikum mit leuchtenden Handylichtern' };
const fotoLasershow = { src: lasershow, text: 'Lasershow über der Bühne im vollen Festzelt' };
const linkKingRalf = { href: 'https://kingralf.com', label: 'Mehr über King Ralf' };

export const fest2022: Festtag[] = [
  {
    id: 'freitag',
    wochentag: 'Freitag',
    tag: '1',
    titel: 'Acoustic Rock',
    untertitel: 'King Ralf',
    karte: { titel: 'King Ralf', zusatz: 'Acoustic Rock', stichworte: ['Fassanstich', 'Live-Musik'] },
    programm: [
      ['18.30 Uhr', 'Start ins Festwochenende'],
      ['19.00 Uhr', 'Fassanstich mit Bürgermeister Hepp'],
      ['20.00 Uhr', 'Acoustic Rock mit King Ralf'],
    ],
    specials: 'Bar, Cocktailbar, Whiskey-Bar, Hefestand und Weinlaube',
    link: linkKingRalf,
    fotos: [fotoKingRalf],
  },
  {
    id: 'samstag',
    wochentag: 'Samstag',
    tag: '2',
    titel: 'Seebeben',
    untertitel: 'DJ Luke Miller',
    karte: { titel: 'Seebeben', zusatz: 'DJ Luke Miller', stichworte: ['Lasershow', 'Party im Festzelt'] },
    programm: [['20.00 Uhr', 'Seebeben mit DJ Luke Miller und großer Lasershow']],
    specials: 'Hefestand, Schnaps-Bar und Cocktail-Bar',
    fotos: [fotoParty, fotoDjPult],
  },
  {
    id: 'sonntag',
    wochentag: 'Sonntag',
    tag: '3',
    titel: 'Hockete',
    untertitel: 'für Jung und Alt',
    karte: { titel: 'Hockete', zusatz: 'für Jung und Alt', stichworte: ['Festgottesdienst', 'Kaffee & Kuchen', 'Spiele für Groß und Klein'] },
    programm: [
      ['10.15 Uhr', 'Zeltgottesdienst mit Pfarrer Dörflinger und der Musikkapelle Tiefenbach'],
      ['11.30 Uhr', 'Mittagstisch mit der Musikkapelle Tiefenbach'],
      ['13.00 Uhr', 'Kaffee und Kuchen, Spiele für Groß und Klein'],
      ['17.00 Uhr', 'Wurstsalatvesper mit musikalischer Unterhaltung'],
      ['19.00 Uhr', 'Festausklang mit musikalischer Unterhaltung'],
    ],
    fotos: [],
  },
];

export const fest2027: Festtag[] = [
  {
    id: 'freitag',
    wochentag: 'Freitag',
    tag: '2',
    titel: 'Acoustic Rock',
    untertitel: 'King Ralf',
    karte: { titel: 'King Ralf', zusatz: 'Acoustic Rock', stichworte: ['Verschiedene Bars', 'Weinlaube', 'Live-Musik'] },
    programm: [
      ['18.30 Uhr', 'Start ins Wochenende'],
      ['19.00 Uhr', 'Fassanstich mit Bürgermeister Hepp'],
      ['20.00 Uhr', 'Acoustic Rock mit King Ralf'],
    ],
    specials: 'Bar, Cocktailbar, Whiskey-Bar, Hefestand und Weinlaube',
    link: linkKingRalf,
    fotos: [fotoKingRalf],
  },
  {
    id: 'samstag',
    wochentag: 'Samstag',
    tag: '3',
    titel: 'Seebeben',
    untertitel: 'DJ LOK',
    karte: { titel: 'Seebeben', zusatz: 'DJ LOK', stichworte: ['Party im Festzelt', 'Cocktail-Bar'] },
    programm: [['20.00 Uhr', 'Seebeben Alleshausen mit DJ LOK']],
    specials: 'Hefestand, Schnaps-Bar und Cocktail-Bar',
    fotos: [fotoLasershow, fotoParty],
  },
  {
    id: 'sonntag',
    wochentag: 'Sonntag',
    tag: '4',
    titel: 'Hockete',
    untertitel: 'mit den Musikkapellen Tiefenbach und Pflummern',
    karte: { titel: 'Hockete', zusatz: 'MK Tiefenbach & Pflummern', stichworte: ['Festgottesdienst', 'Mittagstisch', 'Kinderspiele'] },
    programm: [
      ['10.15 Uhr', 'Zeltgottesdienst mit der Musikkapelle Tiefenbach'],
      ['11.30 Uhr', 'Mittagstisch mit der Musikkapelle Tiefenbach'],
      ['13.00 Uhr', 'Kaffee und Kuchen, dazu Kinderspiele'],
      ['17.00 Uhr', 'Wurstsalatvesper mit der Musikkapelle Pflummern'],
      ['19.00 Uhr', 'Festausklang mit musikalischer Unterhaltung'],
    ],
    fotos: [],
  },
];
