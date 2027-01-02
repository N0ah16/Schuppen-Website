// Passwort für /stehtische/verwaltung, abgeleitet aus dem Schlüssel des
// Mitgliederbereichs. So braucht Netlify keine weitere Umgebungsvariable.
// Anzeigen: npm run stehtische-passwort -- <Pfad zu schluessel.txt>
import { createHmac } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const ZEICHEN = 'abcdefghijkmnpqrstuvwxyz23456789'; // ohne l, o, 0 und 1

export function verwaltungsPasswort(schluesselHex) {
  const schluessel = Buffer.from(schluesselHex.trim(), 'hex');
  if (schluessel.length !== 32) return undefined;
  const bytes = createHmac('sha256', schluessel).update('stehtische-verwaltung').digest().subarray(0, 16);
  return [...bytes].map((b) => ZEICHEN[b % 32]).join('').replace(/(.{4})(?=.)/g, '$1-');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  console.log(verwaltungsPasswort(readFileSync(process.argv[2], 'utf8')) ?? 'In der Datei steht kein gültiger Schlüssel (64 Zeichen).');
}
