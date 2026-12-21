# Bilder

Hier liegen die Fotos und Poster (.jpg, am besten rund 2000 px breit). Astro
verkleinert sie beim Bauen automatisch. So kommt ein Bild auf eine Seite:

```astro
import foto from '../assets/bilder/dateiname.jpg';
<Bild label="Kurze Beschreibung des Bildes" src={foto} />
```

Ohne `src` zeigt `<Bild>` einen Platzhalter.
