import type { ImageMetadata } from 'astro';
import type { Foto } from '../components/Galerie.astro';
import aeffles from '../assets/bilder/aeffles-fescht-2027.jpg';
import messe from '../assets/bilder/ausbildungsmesse-2027.jpg';
import maibaum from '../assets/bilder/maibaumstellen.jpg';
import cocktail from '../assets/bilder/cocktailparty-ohne-datum.jpg';
import dorfhockete from '../assets/bilder/dorfhockete-ohne-datum.jpg';
import irish from '../assets/bilder/irish-party.jpg';
import irishMusik from '../assets/bilder/irish-party/musik.jpg';
import irishPublikum from '../assets/bilder/irish-party/publikum.jpg';
import ringpaschen from '../assets/bilder/ringpaschen.jpg';
import jubilaeum from '../assets/bilder/jubilaeum/flyer-2027-uebersicht.jpg';
import feierabend from '../assets/bilder/feierabendhockete.jpg';

export type Veranstaltung = {
  titel: string;
  /** Adresse der Infoseite: /veranstaltungen/<slug> */
  slug: string;
  /** Titel der zugehörigen Einträge in termine.ts. Datum und Kalenderdatei kommen von dort. */
  termine: string[];
  /** Steht in der Übersicht, solange kein kommender Termin eingetragen ist. */
  ohneTermin: string;
  /** Es steht noch nicht fest, ob die Veranstaltung stattfindet. */
  ungewiss?: boolean;
  /** Einleitungssatz: Wann ist das Fest immer? Steht in der Übersicht vor `text`. */
  wann?: string;
  text: string;
  bilder: { foto?: ImageMetadata; text: string }[];
  /** In der Übersicht farbig hervorheben (Jubiläum) */
  hervorgehoben?: boolean;
  /** Flyer ganz zeigen, mit dieser Farbe dahinter. Ohne Angabe füllt das Bild die Fläche. */
  grund?: string;
  /** Inhalt der einfachen Infoseite. Fehlt er, gibt es eine eigene Seite in src/pages/veranstaltungen/. */
  info?: { absaetze: string[]; /** Zusatz, der nach dem Tag `bis` verschwindet */ hinweis?: { bis: string; text: string }; programm?: { wann: string; was: string }[]; fotos?: { titel: string; bilder: Foto[] } };
};

export const veranstaltungen: Veranstaltung[] = [
  {
    titel: 'Ringpaschen',
    slug: 'ringpaschen',
    termine: ['Ringpaschen'],
    ohneTermin: 'Februar / März, Datum folgt',
    wann: 'Immer am Sonntag nach Aschermittwoch.',
    text: 'Würfeln, Daumen drücken und mit etwas Glück einen Funkenring gewinnen.',
    bilder: [{ foto: ringpaschen, text: 'Geflochtene Funkenringe mit Hagelzucker' }],
    info: { absaetze: [
        'Immer am Sonntag nach Aschermittwoch ist Ringpaschen, bei uns ein echter Klassiker: Gemeinsam sitzen wir am Tisch und lassen die Würfel rollen. Wer die höchste Zahl wirft, gewinnt einen Funkenring.',
        'Für die nötige Stärkung sorgt unser Weißwurst- und Saitenfrühstück.',
        'Du möchtest dein Glück lieber nicht herausfordern? Kein Problem: Die Funkenringe kannst du auch einfach so kaufen und mit nach Hause nehmen.',
      ] },
  },
  {
    titel: 'Maibaumstellen',
    slug: 'maibaumstellen',
    termine: ['Maibaumstellen'],
    ohneTermin: '30. April',
    wann: 'Jedes Jahr am 30. April.',
    text: 'Das Dorf kommt zusammen: mit Dennete aus dem Backhaus und Getränken zugunsten des Kindergartens.',
    bilder: [{ foto: maibaum, text: 'Einladung zum Maibaumstellen 2026: 30. April, 18 Uhr, Dorfplatz Alleshausen, traditionelle Dennete aus dem Backhaus' }],
    grund: '#b9bcad',
  },
  {
    titel: 'Feierabendhockete',
    slug: 'feierabendhockete',
    termine: ['Feierabendhockete'],
    ohneTermin: '2027 noch ungewiss',
    ungewiss: true,
    text: 'Nach der Arbeit in den Schuppen: kühle Getränke und Musik.',
    bilder: [{ foto: feierabend, text: 'Flyer Schuppen Feierabendhockete' }],
    grund: '#374db3',
    info: { absaetze: ['Nach der Arbeit in den Schuppen: Bei der Feierabendhockete gibt es kühle Getränke und Musik.', 'Ob es 2027 eine Feierabendhockete gibt, steht noch nicht fest. Sobald wir mehr wissen, erfahrt ihr es hier und auf Instagram.'] },
  },
  {
    titel: '55 Jahre: Jubiläums-Festwochenende',
    slug: 'festwochenende-2027',
    termine: ['Jubiläums-Festwochenende'],
    ohneTermin: 'Juli 2027',
    wann: 'Alle fünf Jahre feiern wir groß.',
    text: 'Drei Tage Festzelt mit King Ralf, Seebeben und Hockete auf dem Festplatz Alleshausen.',
    bilder: [{ foto: jubilaeum, text: 'Vorläufiger Flyer zum Festwochenende vom 2. bis 4. Juli 2027' }],
    hervorgehoben: true,
  },
  {
    titel: 'Cocktailparty & Dorfhockete',
    slug: 'cocktailparty-dorfhockete',
    termine: ['Cocktailparty', 'Dorfhockete'],
    ohneTermin: '2027 noch ungewiss',
    ungewiss: true,
    wann: 'Normalerweise am Wochenende um den 1. August, in Jubiläumsjahren meist nicht.',
    text: 'Zwei Tage hintereinander im Schuppen: samstags Cocktails, sonntags Frühschoppen, Mittagessen, Kaffee und Kuchen.',
    bilder: [
      { foto: cocktail, text: 'Schriftzug Schuppen Cocktailparty' },
      { foto: dorfhockete, text: 'Schriftzug Schuppen Dorfhockete' },
    ],
    grund: '#d16123',
    info: {
      absaetze: ['Normalerweise feiern wir am Wochenende um den 1. August gleich zwei Feste: Am Samstagabend mixen wir Cocktails, am Sonntag geht es im Schuppen mit der Dorfhockete weiter.'],
      hinweis: { bis: '2027-08-01', text: '2027 feiern wir unser Jubiläum. Ob es trotzdem eine Cocktailparty und eine Dorfhockete gibt, steht noch nicht fest. Sobald wir mehr wissen, erfahrt ihr es hier und auf Instagram.' },
      programm: [
        { wann: 'Samstag, ab 20 Uhr', was: 'Cocktailparty' },
        { wann: 'Sonntag, ab 10 Uhr', was: 'Dorfhockete mit Frühschoppen, Mittagessen, Kaffee und Kuchen' },
        { wann: 'Sonntag, ab 17 Uhr', was: 'Wurstsalat' },
      ],
    },
  },
  {
    titel: 'Äffles-Fescht',
    slug: 'aeffles-fescht',
    termine: ['Äffles-Fescht'],
    ohneTermin: 'Anfang Oktober, Datum folgt',
    wann: 'Jedes Jahr am zweiten Freitag im Oktober.',
    text: 'DJs, vier Bars und Affen-Tänzer in der Federseehalle. Ab 16.',
    bilder: [{ foto: aeffles, text: 'Poster Äffles-Fescht am 8. Oktober 2027' }],
    grund: '#04140c',
  },
  {
    titel: 'Ausbildungsmesse',
    slug: 'ausbildungsmesse',
    termine: ['Ausbildungsmesse'],
    ohneTermin: 'Anfang November, Datum folgt',
    wann: 'Jedes Jahr an einem Freitag in der ersten Novemberhälfte.',
    text: 'Seit 2012: „Arbeit ist Zukunft – informiere dich jetzt!“ im Campus im Grünen.',
    bilder: [{ foto: messe, text: 'Poster Ausbildungsmesse am 12. November 2027' }],
    grund: '#ffffff',
  },
  {
    titel: 'Irish Party',
    slug: 'irish-party',
    termine: ['Irish Party mit Open Stage'],
    ohneTermin: '26. Dezember',
    wann: 'Immer am 2. Weihnachtsfeiertag, dem 26. Dezember.',
    text: 'Irish Party im Schuppen mit Open Stage: Zeig dein Talent auf der Bühne!',
    bilder: [{ foto: irish, text: 'Flyer Irish Party im Schuppen am 26. Dezember, 20 Uhr, mit Open Stage' }],
    grund: '#efe6cf',
    info: {
      absaetze: ['Immer am 2. Weihnachtsfeiertag, dem 26. Dezember, wird der Schuppen zum Irish Pub, mit Cider, Guinness, Whiskey und vielem mehr.', 'Dazu gibt es eine Open Stage: Zeig dein Talent auf der Bühne!'],
      fotos: {
        titel: 'Zeig dein Talent!',
        bilder: [
          { foto: irishPublikum, label: 'Der volle Schuppen in grünem und blauem Licht, vorne spielen zwei Musiker', class: 'aspect-[4/3]' },
          { foto: irishMusik, label: 'Zwei Musiker mit Akustikgitarren singen auf der Bühne im Schuppen', class: 'aspect-[4/3] md:aspect-auto', ausschnitt: 'object-[45%_50%]' },
        ],
      },
    },
  },
];

/** Adresse der Infoseite zu einem Termin aus termine.ts, falls es eine gibt. */
export const seiteFuer = (titel: string) => {
  const ev = veranstaltungen.find((v) => v.termine.includes(titel));
  return ev && `/veranstaltungen/${ev.slug}`;
};
