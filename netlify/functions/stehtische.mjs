// Belegungskalender des Stehtischverleihs. Gespeichert werden nur Zeitraum,
// Stückzahl und Anfragenummer (Netlify Blobs). Name und E-Mail-Adresse gehen
// ausschließlich über das Formular (Netlify Forms) an den Verein.
//
//   GET  /api/stehtische             öffentlich: belegte Zeiträume ohne Anfragenummer
//   POST /api/stehtische             öffentlich: neue Anfrage in den Kalender eintragen
//   POST /api/stehtische/verwaltung  mit Passwort: ansehen, zusagen, eintragen, löschen
//
// Das Passwort der Verwaltung leitet sich aus MITGLIEDER_SCHLUESSEL ab,
// `npm run stehtische-passwort -- <schluessel.txt>` zeigt es an.
import { createHash, timingSafeEqual } from 'node:crypto';
import { getStore } from '@netlify/blobs';
import { anzahlTage, BESTAND, istDatum, MONATE_VORAUS, plusTage } from '../../src/data/stehtische.mjs';
import { verwaltungsPasswort } from '../../scripts/stehtische-passwort.mjs';

const MAX_TAGE = 31;
const MAX_ANFRAGEN = 80; // offene Anfragen insgesamt, damit niemand den Kalender flutet

const kopf = { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex', 'X-Content-Type-Options': 'nosniff' };
const antwort = (status, daten) => Response.json(daten, { status, headers: kopf });

const hash = (text) => createHash('sha256').update(text).digest();
const gleich = (a, b) => timingSafeEqual(hash(a), hash(b));
const heute = () => new Date().toISOString().slice(0, 10);

// Vorschauen bekommen einen eigenen Speicher, damit Tests nicht im echten Kalender landen.
const speicherFuer = (context) => getStore({ name: `stehtische-${context?.deploy?.context ?? 'dev'}`, consistency: 'strong', region: 'eu-central-1' });

async function alleEintraege(speicher) {
  const { blobs } = await speicher.list();
  const eintraege = await Promise.all(blobs.map(({ key }) => speicher.get(key, { type: 'json' })));
  return eintraege.filter(Boolean).sort((a, b) => a.von.localeCompare(b.von) || a.eingang.localeCompare(b.eingang));
}

/** Übernimmt nur geprüfte Werte. Gibt undefined zurück, wenn etwas nicht stimmt. */
function pruefe(daten) {
  const { von, bis, tische, hussen = 0 } = daten ?? {};
  if (!istDatum(von) || !istDatum(bis) || von < heute() || bis < von || anzahlTage(von, bis) > MAX_TAGE) return undefined;
  if (von > plusTage(heute(), (MONATE_VORAUS + 1) * 31)) return undefined;
  if (!Number.isInteger(tische) || tische < 1 || tische > BESTAND) return undefined;
  if (!Number.isInteger(hussen) || hussen < 0 || hussen > tische) return undefined;
  return { von, bis, tische, hussen };
}

async function anfragen(speicher, daten) {
  const geprueft = pruefe(daten);
  if (!geprueft || !/^[A-Z2-9]{6}$/.test(daten?.nummer ?? '')) return antwort(400, { fehler: 'angaben' });
  const eintraege = await alleEintraege(speicher);
  // Vergangene Zeiträume bei dieser Gelegenheit löschen.
  await Promise.all(eintraege.filter((e) => e.bis < heute()).map((e) => speicher.delete(e.nummer)));
  if (eintraege.filter((e) => !e.vergeben && e.bis >= heute()).length >= MAX_ANFRAGEN) return antwort(429, { fehler: 'voll' });
  const neu = { nummer: daten.nummer, ...geprueft, vergeben: false, eingang: new Date().toISOString() };
  const { modified } = await speicher.setJSON(neu.nummer, neu, { onlyIfNew: true });
  return modified ? antwort(201, {}) : antwort(409, { fehler: 'nummer' });
}

async function verwalten(speicher, daten) {
  const richtig = verwaltungsPasswort(process.env.MITGLIEDER_SCHLUESSEL ?? '');
  if (!richtig) return antwort(503, { fehler: 'nicht-eingerichtet' });
  const eingabe = String(daten?.passwort ?? '').toLowerCase().replace(/[^a-z0-9]/g, '');
  if (!gleich(eingabe, richtig.replaceAll('-', ''))) {
    await new Promise((fertig) => setTimeout(fertig, 800)); // bremst Ausprobieren
    return antwort(401, { fehler: 'passwort' });
  }

  const { aktion, nummer } = daten;
  if (aktion === 'eintragen') {
    const geprueft = pruefe(daten);
    if (!geprueft) return antwort(400, { fehler: 'angaben' });
    const eigene = `V${Date.now().toString(36).toUpperCase()}`;
    await speicher.setJSON(eigene, { nummer: eigene, ...geprueft, vergeben: true, eingang: new Date().toISOString() });
  } else if (aktion === 'loeschen') {
    await speicher.delete(String(nummer));
  } else if (aktion === 'zusagen' || aktion === 'zuruecknehmen') {
    const eintrag = await speicher.get(String(nummer), { type: 'json' });
    if (!eintrag) return antwort(404, { fehler: 'nummer' });
    await speicher.setJSON(eintrag.nummer, { ...eintrag, vergeben: aktion === 'zusagen' });
  } else if (aktion !== 'liste') {
    return antwort(400, { fehler: 'aktion' });
  }
  return antwort(200, { eintraege: (await alleEintraege(speicher)).filter((e) => e.bis >= heute()) });
}

export default async (req, context) => {
  const speicher = speicherFuer(context);
  if (req.method === 'POST') {
    const daten = await req.json().catch(() => null);
    return new URL(req.url).pathname.replace(/\/$/, '').endsWith('/verwaltung') ? verwalten(speicher, daten) : anfragen(speicher, daten);
  }
  if (req.method !== 'GET') return antwort(405, { fehler: 'methode' });
  const eintraege = (await alleEintraege(speicher)).filter((e) => e.bis >= heute());
  return antwort(200, { eintraege: eintraege.map(({ von, bis, tische, vergeben }) => ({ von, bis, tische, vergeben })) });
};

export const config = {
  path: ['/api/stehtische', '/api/stehtische/verwaltung'],
  rateLimit: { windowLimit: 40, windowSize: 60, aggregateBy: ['ip', 'domain'] },
};
