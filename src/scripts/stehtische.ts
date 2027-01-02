// Kalender und Anfrageformular des Stehtischverleihs. Die beiden Datumsfelder
// sind die Quelle für den Zeitraum, der Kalender liest und füllt sie nur.
import { anzahlTage, belegungAm, belegungImZeitraum, BESTAND, istDatum, kautionFuer, MIETTAGE, MONATE_VORAUS, plusTage, PREISE } from '../data/stehtische.mjs';

type Eintrag = { von: string; bis: string; tische: number; vergeben: boolean };

const API = '/api/stehtische';
const MAX_TAGE = 31;
const box = document.querySelector<HTMLElement>('[data-verleih]')!;
const form = box.querySelector('form')!;
const finde = <T extends HTMLElement>(auswahl: string) => box.querySelector<T>(auswahl)!;
const feld = (name: string) => form.elements.namedItem(name) as HTMLInputElement;
const abholung = feld('abholung');
const rueckgabe = feld('rueckgabe');
const tische = feld('tische');
const hussen = feld('hussen');
const monate = finde('[data-monate]');
const lage = finde('[data-lage]');

const zwei = (n: number) => String(n).padStart(2, '0');
const jetzt = new Date();
const heute = `${jetzt.getFullYear()}-${zwei(jetzt.getMonth() + 1)}-${zwei(jetzt.getDate())}`;
const datum = (iso: string, art: Intl.DateTimeFormatOptions) => new Date(`${iso}T12:00:00`).toLocaleDateString('de-DE', art);
const lang = (iso: string) => datum(iso, { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' });
const kurz = (iso: string) => datum(iso, { day: '2-digit', month: '2-digit', year: 'numeric' });
const euro = (n: number) => n.toLocaleString('de-DE', { style: 'currency', currency: 'EUR' });
const stueck = (n: number) => `${n} ${n === 1 ? 'Tisch' : 'Tische'}`;

/** Monate seit dem Jahr 0, damit sich über Jahresgrenzen rechnen lässt. */
const monatVon = (iso: string) => Number(iso.slice(0, 4)) * 12 + Number(iso.slice(5, 7)) - 1;
const ersterMonat = monatVon(heute);
const letzterMonat = ersterMonat + MONATE_VORAUS;
const letzterTag = plusTage(`${Math.floor((letzterMonat + 1) / 12)}-${zwei(((letzterMonat + 1) % 12) + 1)}-01`, -1);

let eintraege: Eintrag[] = [];
let erreichbar = true;
let sichtbar = ersterMonat;
let fokusTag = '';

const zeitraum = () => {
  const von = istDatum(abholung.value) ? abholung.value : '';
  const bis = istDatum(rueckgabe.value) ? rueckgabe.value : '';
  return { von, bis, vollstaendig: Boolean(von && bis && von <= bis) };
};

function knopf(iso: string) {
  const { von, bis, vollstaendig } = zeitraum();
  const { angefragt, vergeben } = belegungAm(iso, eintraege);
  const voll = vergeben >= BESTAND;
  const b = document.createElement('button');
  b.type = 'button';
  b.dataset.tag = iso;
  b.textContent = String(Number(iso.slice(8)));
  b.disabled = iso < heute || voll;
  b.className = 'kal-tag';
  b.classList.toggle('voll', voll && iso >= heute);
  b.classList.toggle('teils', vergeben > 0 && !voll);
  b.classList.toggle('angefragt', angefragt > 0 && !voll);
  b.classList.toggle('im-zeitraum', vollstaendig && von < iso && iso < bis);
  b.classList.toggle('rand', iso === von || (vollstaendig && iso === bis));
  const stand = [vergeben && (voll ? 'alle Tische vergeben' : `${stueck(vergeben)} vergeben`), angefragt && `${stueck(angefragt)} angefragt`].filter(Boolean).join(', ') || 'frei';
  b.setAttribute('aria-label', `${lang(iso)}: ${stand}`);
  b.setAttribute('aria-pressed', String(iso === von || iso === bis || (vollstaendig && von < iso && iso < bis)));
  b.title = stand;
  return b;
}

function monatsblatt(monat: number) {
  const jahr = Math.floor(monat / 12);
  const m = monat % 12;
  const blatt = document.createElement('div');
  // Am Handy steht nur ein Monat, der zweite kommt ab mittlerer Breite dazu.
  blatt.className = monat === sichtbar ? 'min-w-0' : 'hidden min-w-0 md:block';
  const titel = document.createElement('h3');
  titel.className = 'text-center text-xl';
  titel.textContent = new Date(jahr, m, 1, 12).toLocaleDateString('de-DE', { month: 'long', year: 'numeric' });
  const raster = document.createElement('div');
  raster.className = 'mt-4 grid grid-cols-7 gap-1 text-center';
  for (const tag of ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So']) {
    const kopf = document.createElement('span');
    kopf.setAttribute('aria-hidden', 'true');
    kopf.className = 'pb-1 text-sm text-muted';
    kopf.textContent = tag;
    raster.append(kopf);
  }
  const tage = new Date(jahr, m + 1, 0).getDate();
  for (let t = 1; t <= tage; t++) {
    const b = knopf(`${jahr}-${zwei(m + 1)}-${zwei(t)}`);
    if (t === 1) b.style.gridColumnStart = String(((new Date(jahr, m, 1).getDay() + 6) % 7) + 1);
    raster.append(b);
  }
  blatt.append(titel, raster);
  return blatt;
}

function zeichneKalender() {
  monate.replaceChildren(monatsblatt(sichtbar), monatsblatt(sichtbar + 1));
  finde<HTMLButtonElement>('[data-zurueck]').disabled = sichtbar <= ersterMonat;
  finde<HTMLButtonElement>('[data-weiter]').disabled = sichtbar >= letzterMonat;
  // Nur ein Tag liegt in der Tab-Reihenfolge, dazwischen geht es mit den Pfeiltasten.
  const tage = [...monate.querySelectorAll<HTMLButtonElement>('.kal-tag:not(:disabled)')];
  const ziel = tage.find((t) => t.dataset.tag === fokusTag) ?? tage.find((t) => t.classList.contains('rand')) ?? tage[0];
  tage.forEach((t) => { t.tabIndex = t === ziel ? 0 : -1; });
}

function zeichneAuswahl() {
  const { von, bis, vollstaendig } = zeitraum();
  const anzahl = Math.min(BESTAND, Math.max(0, tische.valueAsNumber || 0));
  const mitHusse = Math.min(anzahl, Math.max(0, hussen.valueAsNumber || 0));
  hussen.max = String(anzahl || BESTAND);
  box.querySelectorAll<HTMLElement>('[data-tische] [data-tisch]').forEach((t, i) => {
    t.toggleAttribute('data-an', i < anzahl);
    t.toggleAttribute('data-husse', i < mitHusse);
  });

  const tage = vollstaendig ? anzahlTage(von, bis) : 0;
  const summe = euro(anzahl * PREISE.tisch + mitHusse * PREISE.husse);
  const laenger = tage > MIETTAGE;
  for (const [art, menge, preis] of [['tisch', anzahl, PREISE.tisch], ['husse', mitHusse, PREISE.husse]] as const) {
    const zeile = finde(`[data-zeile="${art}"]`);
    zeile.hidden = menge === 0;
    zeile.querySelector('[data-menge]')!.textContent = String(menge);
    zeile.querySelector('[data-einzel]')!.textContent = laenger ? '–' : euro(preis);
    zeile.querySelector('[data-betrag]')!.textContent = laenger ? '–' : euro(menge * preis);
  }
  finde('[data-beleg-zeitraum]').textContent = tage ? `${kurz(von)} bis ${kurz(bis)}` : `bis zu ${MIETTAGE} Tage`;
  finde('[data-mwst]').hidden = laenger;
  finde('[data-beleg-hinweis]').textContent = laenger
    ? `Für mehr als ${MIETTAGE} Tage nennen wir euch den Preis mit unserer Antwort.`
    : 'Unverbindliche Übersicht, keine Rechnung.';
  finde('[data-summe]').textContent = laenger ? 'auf Anfrage' : summe;
  // Die Kaution hängt nur von der Anzahl ab, auch bei längerer Miete.
  const kaution = euro(kautionFuer(anzahl));
  finde('[data-kaution]').textContent = kaution;
  feld('kaution').value = `${kaution}, zu zahlen bei der Abholung`;
  feld('richtpreis').value = laenger ? 'auf Anfrage (längerer Zeitraum)' : `${summe} inkl. MwSt.`;

  finde('[data-hinweis]').textContent = !von ? 'Tippt auf den Tag der Abholung.' : !bis ? 'Und wann bringt ihr sie zurück?' : 'Euer Zeitraum ist markiert.';

  abholung.setCustomValidity(von && von < heute ? 'Dieser Tag ist schon vorbei.' : '');
  let datumsfehler = '';
  if (von && bis && bis < von) datumsfehler = 'Die Rückgabe liegt vor der Abholung.';
  else if (tage > MAX_TAGE) datumsfehler = `Über das Formular sind höchstens ${MAX_TAGE} Tage möglich. Schreibt uns sonst bitte eine E-Mail.`;
  rueckgabe.setCustomValidity(datumsfehler);
  tische.setCustomValidity('');

  if (!vollstaendig || datumsfehler) {
    lage.textContent = erreichbar ? datumsfehler : 'Der Kalender ist gerade nicht erreichbar. Eure Anfrage könnt ihr trotzdem schicken.';
    return;
  }
  const { angefragt, vergeben } = belegungImZeitraum(von, bis, eintraege);
  const frei = BESTAND - vergeben;
  let text = `In eurem Zeitraum ist noch nichts angefragt. Alle ${BESTAND} Tische sind frei.`;
  if (frei === 0) {
    text = 'In diesem Zeitraum sind leider an mindestens einem Tag alle Tische vergeben. Bitte wählt andere Tage.';
    tische.setCustomValidity('In diesem Zeitraum sind alle Tische vergeben.');
  } else if (anzahl > frei) {
    text = `In diesem Zeitraum können wir höchstens noch ${stueck(frei)} anbieten, die übrigen sind fest vergeben.`;
    tische.setCustomValidity(`Höchstens noch ${stueck(frei)} möglich.`);
  } else if (angefragt > 0) {
    text = `${vergeben ? `${stueck(vergeben)} fest vergeben, ` : ''}${stueck(angefragt)} von ${BESTAND} angefragt, aber noch nicht fest gebucht. Fragt gern trotzdem an!`;
  } else if (vergeben > 0) {
    text = `${stueck(vergeben)} fest vergeben, ${frei} noch frei. Das reicht für euch.`;
  }
  lage.textContent = erreichbar ? text : 'Der Kalender ist gerade nicht erreichbar. Eure Anfrage könnt ihr trotzdem schicken.';
}

function zeichne() {
  zeichneKalender();
  zeichneAuswahl();
}

async function lade() {
  try {
    const r = await fetch(API);
    if (!r.ok) throw new Error(String(r.status));
    eintraege = (await r.json()).eintraege;
    erreichbar = true;
  } catch {
    erreichbar = false;
  }
  zeichne();
}

function waehle(iso: string) {
  const { von, bis } = zeitraum();
  if (!von || bis || iso < von) {
    abholung.value = iso;
    rueckgabe.value = '';
  } else {
    rueckgabe.value = iso;
  }
  fokusTag = iso;
  zeichne();
  monate.querySelector<HTMLButtonElement>(`[data-tag="${iso}"]`)?.focus();
}

monate.addEventListener('click', (e) => {
  const tag = (e.target as HTMLElement).closest<HTMLButtonElement>('.kal-tag');
  if (tag && !tag.disabled) waehle(tag.dataset.tag!);
});
monate.addEventListener('keydown', (e) => {
  const schritt = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
  const tag = (e.target as HTMLElement).dataset.tag;
  if (!schritt || !tag) return;
  e.preventDefault();
  // Vergangene und volle Tage überspringen.
  let ziel = plusTage(tag, schritt);
  while (ziel >= heute && ziel <= letzterTag && belegungAm(ziel, eintraege).vergeben >= BESTAND) ziel = plusTage(ziel, schritt);
  if (ziel < heute || ziel > letzterTag) return;
  fokusTag = ziel;
  const zweispaltig = matchMedia('(min-width: 768px)').matches;
  if (monatVon(ziel) < sichtbar) sichtbar = monatVon(ziel);
  else if (monatVon(ziel) > sichtbar + (zweispaltig ? 1 : 0)) sichtbar = Math.min(monatVon(ziel), letzterMonat);
  zeichneKalender();
  monate.querySelector<HTMLButtonElement>(`[data-tag="${ziel}"]`)?.focus();
});
const blaettere = (um: number) => {
  sichtbar = Math.min(letzterMonat, Math.max(ersterMonat, sichtbar + um));
  zeichneKalender();
};
finde('[data-zurueck]').addEventListener('click', () => blaettere(-1));
finde('[data-weiter]').addEventListener('click', () => blaettere(1));

for (const eingabe of [abholung, rueckgabe]) {
  eingabe.min = heute;
  eingabe.max = letzterTag;
  eingabe.addEventListener('change', () => {
    rueckgabe.min = zeitraum().von || heute;
    const { von } = zeitraum();
    if (von >= heute && von <= letzterTag) sichtbar = monatVon(von);
    zeichne();
  });
}

// Solange jeder Tisch eine Husse hat, wächst die Zahl der Hussen mit.
let vorherTische = tische.valueAsNumber;
tische.addEventListener('input', () => {
  const anzahl = tische.valueAsNumber;
  if (Number.isNaN(anzahl)) return zeichneAuswahl();
  if (hussen.valueAsNumber === vorherTische || hussen.valueAsNumber > anzahl) hussen.value = String(Math.min(BESTAND, Math.max(0, anzahl)));
  vorherTische = anzahl;
  zeichneAuswahl();
});
hussen.addEventListener('input', zeichneAuswahl);
box.querySelectorAll<HTMLElement>('[data-zaehler]').forEach((z) => {
  const eingabe = z.querySelector('input')!;
  z.querySelectorAll<HTMLButtonElement>('button').forEach((b) => b.addEventListener('click', () => {
    const wert = (eingabe.valueAsNumber || 0) + Number(b.dataset.schritt);
    eingabe.value = String(Math.min(Number(eingabe.max), Math.max(Number(eingabe.min), wert)));
    eingabe.dispatchEvent(new Event('input', { bubbles: true }));
  }));
});

const ZEICHEN = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const neueNummer = () => [...crypto.getRandomValues(new Uint8Array(6))].map((b) => ZEICHEN[b % 32]).join('');

const danke = finde('[data-danke]');
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const fehler = finde('[data-fehler]');
  const senden = form.querySelector<HTMLButtonElement>('button[type="submit"]')!;
  const { von, bis } = zeitraum();
  const nummer = neueNummer();
  feld('nummer').value = nummer;
  feld('subject').value = `Stehtischanfrage ${nummer}: ${kurz(von)} bis ${kurz(bis)}, ${stueck(tische.valueAsNumber)}`;
  senden.disabled = true;
  fehler.textContent = '';
  try {
    const r = await fetch(form.action, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(new FormData(form) as unknown as Record<string, string>) });
    if (!r.ok) throw new Error(String(r.status));
  } catch {
    fehler.textContent = 'Das hat leider nicht geklappt. Bitte versucht es noch einmal oder schreibt uns eine E-Mail.';
    senden.disabled = false;
    return;
  }
  // Die Anfrage ist raus. In den Kalender kommen nur Zeitraum und Anzahl.
  const eingetragen = feld('_gotcha').value === '' && await fetch(API, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ nummer, von, bis, tische: tische.valueAsNumber, hussen: hussen.valueAsNumber }),
  }).then((r) => r.ok, () => false);
  await lade();
  finde('[data-danke-text]').textContent = `${stueck(tische.valueAsNumber)} vom ${lang(von)} bis ${lang(bis)}. Eure Anfragenummer ist ${nummer}.${eingetragen ? ' Im Kalender steht der Zeitraum jetzt als angefragt.' : ''}`;
  form.hidden = true;
  danke.hidden = false;
  danke.querySelector('h3')!.focus();
  senden.disabled = false;
});
finde('[data-nochmal]').addEventListener('click', () => {
  abholung.value = '';
  rueckgabe.value = '';
  danke.hidden = true;
  form.hidden = false;
  zeichne();
  form.scrollIntoView({ block: 'nearest' });
});

zeichne();
lade();
