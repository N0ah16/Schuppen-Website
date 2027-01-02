// Zugang zum Mitgliederbereich. Die Inhalte liegen verschlüsselt in
// intern/mitglieder.mjs, der Schlüssel nur in der Netlify-Umgebungsvariable
// MITGLIEDER_SCHLUESSEL. Ausgeliefert wird erst nach dem richtigen Passwort.
import { createDecipheriv, createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { gunzipSync } from 'node:zlib';
import paket from '../../intern/mitglieder.mjs';
import { mitgliederKalender } from '../lib/mitglieder-kalender.mjs';

const COOKIE = 'mitglied';
const GUELTIG = 30 * 24 * 60 * 60; // Sekunden

let geoeffnet;
function oeffne() {
  if (geoeffnet) return geoeffnet;
  const schluessel = Buffer.from((process.env.MITGLIEDER_SCHLUESSEL ?? '').trim(), 'hex');
  if (schluessel.length !== 32) return undefined;
  const roh = Buffer.from(paket, 'base64');
  try {
    const d = createDecipheriv('aes-256-gcm', schluessel, roh.subarray(0, 12));
    d.setAuthTag(roh.subarray(12, 28));
    const klar = Buffer.concat([d.update(roh.subarray(28)), d.final()]);
    geoeffnet = { ...JSON.parse(gunzipSync(klar).toString('utf8')), schluessel };
  } catch {
    console.error('MITGLIEDER_SCHLUESSEL passt nicht zu intern/mitglieder.mjs');
  }
  return geoeffnet;
}

const hash = (text) => createHash('sha256').update(text).digest();
const gleich = (a, b) => timingSafeEqual(hash(a), hash(b));
// Das Passwort steckt mit in der Signatur: Wird es geändert, müssen sich alle neu anmelden.
const signatur = (bis, { schluessel, passwort }) => createHmac('sha256', schluessel).update(`${bis}|${passwort}`).digest('hex');

// Kalender-Apps können sich nicht anmelden. Der Link enthält deshalb eine geheime
// Kennung, die mit dem Passwort wechselt.
const kalenderKennung = ({ schluessel, passwort }) => createHmac('sha256', schluessel).update(`kalender|${passwort}`).digest('hex').slice(0, 40);
const fuerMitglieder = (bereich) => ({ ...bereich.inhalt, kalenderLink: `/api/mitglieder/kalender/${kalenderKennung(bereich)}` });

function angemeldet(req, bereich) {
  const wert = (req.headers.get('cookie') ?? '').split(/;\s*/).find((c) => c.startsWith(`${COOKIE}=`))?.slice(COOKIE.length + 1);
  const [bis = '', sig = ''] = (wert ?? '').split('.');
  return Number(bis) > Date.now() / 1000 && gleich(sig, signatur(bis, bereich));
}

const kopf = { 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex', 'X-Content-Type-Options': 'nosniff' };
const antwort = (status, daten, mehr = {}) => new Response(JSON.stringify(daten), { status, headers: { ...kopf, 'Content-Type': 'application/json; charset=utf-8', ...mehr } });
const cookie = (wert, dauer) => ({ 'Set-Cookie': `${COOKIE}=${wert}; Path=/api/mitglieder; Max-Age=${dauer}; HttpOnly; Secure; SameSite=Strict` });

export default async (req) => {
  const teile = new URL(req.url).pathname.split('/').filter(Boolean); // api, mitglieder, datei?, id?
  if (req.method === 'DELETE') return antwort(200, {}, cookie('', 0));

  const bereich = oeffne();
  if (!bereich) return antwort(503, { fehler: 'nicht-eingerichtet' });

  if (req.method === 'POST') {
    const passwort = (await req.json().catch(() => null))?.passwort;
    if (typeof passwort !== 'string' || !gleich(passwort.trim(), bereich.passwort)) {
      await new Promise((fertig) => setTimeout(fertig, 800)); // bremst Ausprobieren
      return antwort(401, { fehler: 'passwort' });
    }
    const bis = String(Math.floor(Date.now() / 1000) + GUELTIG);
    return antwort(200, fuerMitglieder(bereich), cookie(`${bis}.${signatur(bis, bereich)}`, GUELTIG));
  }

  if (req.method !== 'GET') return antwort(405, { fehler: 'methode' });
  if (teile[2] === 'kalender') {
    const was = (teile[4] ?? '').replace(/\.ics$/, '');
    const einmalig = new URL(req.url).searchParams.has('datei');
    const text = gleich(teile[3] ?? '', kalenderKennung(bereich)) ? mitgliederKalender(bereich.inhalt.kalender, was, einmalig) : undefined;
    if (!text) return new Response('Diesen Kalender gibt es nicht.', { status: 404, headers: kopf });
    return new Response(text, { headers: { ...kopf, 'Content-Type': 'text/calendar; charset=utf-8', 'Content-Disposition': `${einmalig ? 'attachment' : 'inline'}; filename="amitie-club-${was}.ics"` } });
  }
  const istDatei = teile[2] === 'datei';
  if (!angemeldet(req, bereich)) {
    return istDatei ? new Response(null, { status: 302, headers: { ...kopf, Location: '/mitglieder' } }) : antwort(401, { fehler: 'anmelden' });
  }
  if (!istDatei) return antwort(200, fuerMitglieder(bereich));

  const id = teile[3] ?? '';
  if (!Object.hasOwn(bereich.dateien, id)) return antwort(404, { fehler: 'datei' });
  const { name, base64 } = bereich.dateien[id];
  return new Response(Buffer.from(base64, 'base64'), {
    headers: { ...kopf, 'Content-Type': 'application/pdf', 'Content-Disposition': `attachment; filename="${id}.pdf"; filename*=UTF-8''${encodeURIComponent(name)}` },
  });
};

export const config = {
  path: ['/api/mitglieder', '/api/mitglieder/datei/:id', '/api/mitglieder/kalender/:kennung/:name'],
  rateLimit: { windowLimit: 40, windowSize: 60, aggregateBy: ['ip', 'domain'] },
};
