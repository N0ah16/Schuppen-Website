# Bilder

Hier liegen die Fotos und Poster (.jpg, am besten rund 2000 px breit). Astro
verkleinert sie beim Bauen automatisch. So kommt ein Bild auf eine Seite:

```astro
import foto from '../assets/bilder/dateiname.jpg';
<Bild label="Kurze Beschreibung des Bildes" src={foto} />
```

Ohne `src` zeigt `<Bild>` einen Platzhalter.

Mehrere Fotos mit Vergrößerung zeigt `<Galerie>` (Beispiel: `src/pages/ueber-uns.astro`).
Ein einzelnes Bild oder einen Flyer macht `<Lupe>` antippbar. Vor dem Ablegen die Metadaten entfernen, Handyfotos enthalten oft den Aufnahmeort.
