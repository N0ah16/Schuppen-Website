# Amitié-Club Alleshausen – Website

Neue Website für www.amitie-club.de, gebaut mit [Astro](https://astro.build) und
[Tailwind CSS](https://tailwindcss.com). Die Seite ist komplett statisch:
keine Datenbank, keine Cookies, Schriften liegen im Repository.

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
| Termine je Jahr (Startseite, Terminseiten, Kalenderdatei) | `src/data/termine.ts` |
| Veranstaltungskacheln | `src/data/veranstaltungen.ts` |
| Seiten | `src/pages/` |
| Kopf- und Fußzeile | `src/layouts/Layout.astro` |
| Farben und Schriften | `src/styles/global.css` |
| Fotos und Flyer | `public/bilder/` (siehe `LIESMICH.md` dort) |

Neuen Termin eintragen: in `src/data/termine.ts` beim Jahr eine Zeile ergänzen.
Der Block „Nächster Termin“ auf der Startseite und die Markierung
„Vorbei / Als Nächstes“ aktualisieren sich im Browser von selbst.

## Seiten

Start, Über uns, Veranstaltungen (mit Äffles-Fescht, Maibaumstellen,
Ausbildungsmesse, Festwochenende 2022 inkl. Sponsoren), Termine 2017–2026,
Kontakt, Mitglieder (Platzhalter), Impressum, Datenschutz, 404.

Alte Wix-Adressen (`/aeffles-fescht`, `/2025`, `/member-area` …) leiten auf
die neuen Seiten weiter, siehe `redirects` in `astro.config.mjs`.

## Vor dem Livegang offen

- Echte Fotos und Flyer statt Platzhalter einsetzen.
- Alle `[offen: …]`-Stellen in Impressum und Datenschutz ausfüllen
  (`grep -rn "<Offen" src`), u. a. die Vereinsadresse in der
  Datenschutzerklärung (Hauptstraße 15 oder Obere Torgasse 5) und das
  Vereinsregister.
- Terminlisten 2018–2024 von der alten Seite übertragen.
- Kontaktformular: Formular-Dienst wählen und dessen Adresse als
  Umgebungsvariable `PUBLIC_FORM_ENDPOINT` setzen. Ohne sie zeigt das
  Formular einen Hinweis und verweist auf die Mailadresse.
- Mitgliederbereich: Login-Lösung festlegen (aktuell nur Platzhalterseite).
- Hosting einrichten und DNS bei Netbuild umstellen.
