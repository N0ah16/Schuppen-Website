# Amitié-Club Alleshausen – Website

Neue Website für www.amitie-club.de, gebaut mit [Astro](https://astro.build) und
[Tailwind CSS](https://tailwindcss.com). Die Seite ist komplett statisch:
keine Datenbank, Schriften liegen im Repository. Ausnahme ist der
Mitgliederbereich und der Kalender des Stehtischverleihs (siehe unten).

## Lokal starten

Voraussetzung: Node.js 22.23 oder neuer.

```sh
npm install
npm run dev       # Vorschau mit Live-Reload unter http://localhost:4321
npm run build     # fertige Seite nach dist/
npm run preview   # gebaute Seite ansehen
```

## Wo steht was?

| Was | Datei |
|---|---|
| Vereinsdaten, Adresse, Vorstand, Mail, Social Links | `src/data/site.ts` |
| Feste Termine je Jahr (Startseite, Veranstaltungen, Kalenderdateien) | `src/data/termine.ts` |
| Regeln für die regelmäßigen Feste | `src/data/regeln.ts` |
| Veranstaltungsübersicht und einfache Infoseiten | `src/data/veranstaltungen.ts` |
| Programm der Festwochenenden 2022 und 2027 | `src/data/festwochenenden.ts` |
| Stehtischverleih: Abholort, Bestand, Preise, Kaution, Mietdauer | `src/data/stehtische.mjs` |
| Seiten | `src/pages/` |
| Kopf- und Fußzeile | `src/layouts/Layout.astro` |
| Farben und Schriften | `src/styles/global.css` |
| Fotos und Flyer | `src/assets/bilder/` (siehe `LIESMICH.md` dort) |
| Fotostrecken der Infoseiten | `info.fotos` in `src/data/veranstaltungen.ts`, Anzeige über `src/components/Galerie.astro` |

Die regelmäßigen Feste rücken von selbst weiter: Ist ein Fest vorbei, zeigt die
Website den Termin im nächsten Jahr. Die Regeln dafür stehen in
`src/data/regeln.ts` und reichen fünf Jahre über das letzte Bauen der Seite
hinaus. Berechnete Termine, die sich noch ändern können, heißen
„Voraussichtlich“. Steht ein Termin fest oder weicht er ab: in
`src/data/termine.ts` beim Jahr eine Zeile ergänzen, sie ersetzt den berechneten.

## Seiten

Start, Über uns, Veranstaltungen (mit Äffles-Fescht, Maibaumstellen,
Ausbildungsmesse, Jubiläum 2027, Festwochenende 2022 inkl. Sponsoren), Kalender,
Stehtischverleih, Kontakt, Mitglieder (mit Passwort), Impressum, Datenschutz, 404.

Alte Wix-Adressen (`/aeffles-fescht`, `/2025`, `/member-area` …) leiten auf
die neuen Seiten weiter, siehe `redirects` in `astro.config.mjs`.

## Mitgliederbereich

Dieses Repository ist öffentlich. Interne Inhalte (Namen, Adressen, PDFs,
Passwort) liegen deshalb nur verschlüsselt in `intern/mitglieder.mjs`.
Die Netlify Function `netlify/functions/mitglieder.mjs` prüft das Passwort und
liefert die Inhalte erst danach aus. Aufgebaut werden sie in
`src/scripts/mitglieder.ts`.

- **Einrichten:** In Netlify unter Project configuration → Environment
  variables die Variable `MITGLIEDER_SCHLUESSEL` anlegen (64 Zeichen, Inhalt von
  `schluessel.txt`) und neu deployen.
- **Ändern:** Der Klartext (`inhalt.mjs`, `dokumente/`, `schluessel.txt`) liegt
  außerhalb des Repos. Dort anpassen, dann
  `npm run mitglieder -- <Ordner>` ausführen und `intern/mitglieder.mjs`
  committen. Auch das Passwort steht in `inhalt.mjs`; wird es geändert, müssen
  sich alle neu anmelden.
- **Kalender zum Abonnieren:** `netlify/lib/mitglieder-kalender.mjs` baut sie aus
  dem Jahreskalender. Die Links enthalten eine geheime Kennung, die sich mit dem
  Passwort ändert; danach müssen alle ihre Kalender neu abonnieren.
- **Nie** Klartext, Passwort oder Schlüssel committen.

## Stehtischverleih

Die Seite `/stehtische` besteht aus zwei getrennten Teilen:

- **Formular** `stehtische` über Netlify Forms. Die Empfängeradresse wird nur in
  Netlify eingestellt (Forms → Form notifications), nicht im Code.
- **Kalender** über `netlify/functions/stehtische.mjs`. Gespeichert werden in
  Netlify Blobs nur Zeitraum, Anzahl und Anfragenummer, keine Namen. Vorschauen
  haben einen eigenen Speicher, Tests landen also nicht im echten Kalender.

Unter `/stehtische/verwaltung` werden Anfragen fest gebucht, gelöscht oder selbst
eingetragen. Fest gebucht wird erst, wenn der Kunde das Angebot bestätigt hat. Das Passwort leitet sich aus `MITGLIEDER_SCHLUESSEL` ab und lässt
sich mit `npm run stehtische-passwort -- <schluessel.txt>` anzeigen.

## Logo und Bilder

Das Logo kommt immer über `src/components/Logo.astro` auf die Seite, Fotos über
`src/components/Bild.astro`. Beide erzeugen passende Größen. `vorrang` bekommt
höchstens ein Bild je Seite, nämlich das größte beim Öffnen sichtbare.

## Rechtstexte

Kommt ein neuer Dienst dazu (Karte, Video, Statistik, Ticketverkauf …), muss
`src/pages/datenschutz.astro` vorher ergänzt und `stand` dort angepasst werden.

## Vor dem Livegang offen

- Fotos vom Vereinsheim auf „Über uns“ einsetzen (dort stehen noch Platzhalter).
- Vorläufige Bilder ersetzen: Maibaum-Einladung 2026, Funkenringe, Flyer zum Jubiläum 2027.
- Kontaktformular: läuft auf Netlify über Netlify Forms (in Netlify unter
  Forms → Form notifications eine Mail-Benachrichtigung einrichten). Bei
  einem anderen Hoster die Adresse eines Formular-Dienstes als
  `PUBLIC_FORM_ENDPOINT` setzen.
- Hosting: Netlify (Einstellungen in `netlify.toml`). Danach DNS bei Netbuild umstellen.
