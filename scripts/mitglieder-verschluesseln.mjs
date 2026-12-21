// Verschlüsselt die Inhalte des Mitgliederbereichs nach intern/mitglieder.mjs.
// Aufruf: npm run mitglieder -- <Ordner>
// Der Ordner liegt außerhalb des (öffentlichen) Repos und enthält inhalt.mjs,
// dokumente/*.pdf und schluessel.txt (32 Byte als Hex, derselbe Wert wie
// MITGLIEDER_SCHLUESSEL in Netlify).
import { createCipheriv, randomBytes } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { gzipSync } from 'node:zlib';

const ordner = process.argv[2];
if (!ordner) throw new Error('Bitte den Ordner mit inhalt.mjs angeben.');
const schluessel = Buffer.from(readFileSync(join(ordner, 'schluessel.txt'), 'utf8').trim(), 'hex');
if (schluessel.length !== 32) throw new Error('schluessel.txt muss 32 Byte als Hex enthalten.');

const { passwort, inhalt } = await import(pathToFileURL(resolve(ordner, 'inhalt.mjs')).href);
const dateien = {};
for (const { dateien: liste } of inhalt.dokumente) {
  for (const d of liste) dateien[d.id] = { name: d.datei, base64: readFileSync(join(ordner, 'dokumente', d.datei)).toString('base64') };
}

const iv = randomBytes(12);
const cipher = createCipheriv('aes-256-gcm', schluessel, iv);
const daten = Buffer.concat([cipher.update(gzipSync(JSON.stringify({ passwort, inhalt, dateien }))), cipher.final()]);
const paket = Buffer.concat([iv, cipher.getAuthTag(), daten]).toString('base64');
writeFileSync(new URL('../intern/mitglieder.mjs', import.meta.url), `// Verschlüsselt, erzeugt von scripts/mitglieder-verschluesseln.mjs. Nicht von Hand ändern.\nexport default '${paket}';\n`);
console.log(`intern/mitglieder.mjs geschrieben (${Object.keys(dateien).length} Dokumente, ${Math.round(paket.length / 1024)} KB)`);
