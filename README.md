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
| Veranstaltungskacheln und einfache Infoseiten | `src/data/veranstaltungen.ts` |
| Seiten | `src/pages/` |
| Kopf- und Fußzeile | `src/layouts/Layout.astro` |
| Farben und Schriften | `src/styles/global.css` |
| Fotos und Flyer | `src/assets/bilder/` (siehe `LIESMICH.md` dort) |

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

- Restliche Platzhalter durch Fotos und Flyer ersetzen.
- Alle `[offen: …]`-Stellen in Impressum und Datenschutz ausfüllen
  (`grep -rn "<Offen" src`), u. a. die Vereinsadresse in der
  Datenschutzerklärung (Hauptstraße 15 oder Obere Torgasse 5) und das
  Vereinsregister.
- Terminlisten 2018–2024 von der alten Seite übertragen.
- Kontaktformular: läuft auf Netlify über Netlify Forms (in Netlify unter
  Forms → Form notifications eine Mail-Benachrichtigung einrichten). Bei
  einem anderen Hoster die Adresse eines Formular-Dienstes als
  `PUBLIC_FORM_ENDPOINT` setzen.
- Mitgliederbereich: Login-Lösung festlegen (aktuell nur Platzhalterseite).
- Hosting: Netlify (Einstellungen in `netlify.toml`). Danach DNS bei Netbuild umstellen.
