// Zeichnungen für die Äffles-Fescht-Seite im Stil des Plakats: schwarze Affen
// mit gelber Kontur, Palmwedel, Bananen. Alles SVG, damit es scharf und klein bleibt.
export const GELB = '#ffe600';

export type Pose = 'arm' | 'schwanz' | 'kopf' | 'haende';
export type Farbe = 'schwarz' | 'rosa';
export type InDerHand = 'banane' | 'cocktail';

type Linie = [d: string, breite: number];
type Ellipse = [cx: number, cy: number, rx: number, ry: number];

const KONTUR = 5;

/** Kleine Banane, 100 × 60, Mitte bei 0/0 */
export const banane =
  '<g transform="translate(-50 -30)"><path d="M9 8C14 62 78 72 95 26l-5-5C74 42 34 42 20 5Z" fill="#ffd800" stroke="#15130f" stroke-width="3" stroke-linejoin="round"/>' +
  '<path d="M9 8 8 1l9-1 3 5Z" fill="#6b4a12"/><path d="m95 26 3-5-5-4-3 4Z" fill="#6b4a12"/><path d="M18 22C28 52 66 58 86 34" fill="none" stroke="#e0ac00" stroke-width="3" stroke-linecap="round"/></g>';

const cocktail =
  '<g><path d="m14-34-12 40" stroke="#ff4f8b" stroke-width="5" stroke-linecap="round"/><path d="M-22-18h44L14 26h-28Z" fill="#cdf5ff" fill-opacity=".9" stroke="#15130f" stroke-width="3" stroke-linejoin="round"/>' +
  '<path d="M-19-6h38l-6 29h-26Z" fill="#ff8a1f"/><circle cx="-20" cy="-18" r="11" fill="#b6e34b" stroke="#15130f" stroke-width="3"/></g>';

function kopf(cx: number, cy: number, dreh: number, fell: string, haut: string) {
  const ohren = [-46, 46];
  return `<g transform="translate(${cx} ${cy}) rotate(${dreh})">` +
    `<g fill="${fell}" stroke="${GELB}" stroke-width="${KONTUR * 2}" stroke-linejoin="round">${ohren.map((x) => `<circle cx="${x}" cy="-2" r="17"/>`).join('')}<path d="M-14-40C-16-56-4-60 0-48 4-62 18-58 12-40Z"/><ellipse rx="47" ry="43"/></g>` +
    `<g fill="${fell}">${ohren.map((x) => `<circle cx="${x}" cy="-2" r="17"/>`).join('')}<path d="M-14-38C-16-56-4-60 0-48 4-62 18-58 12-38Z"/><ellipse rx="47" ry="43"/></g>` +
    `<g fill="${haut}">${ohren.map((x) => `<circle cx="${x}" cy="-2" r="9"/>`).join('')}<circle cx="-15" cy="-7" r="19"/><circle cx="15" cy="-7" r="19"/><ellipse cy="17" rx="33" ry="22"/></g>` +
    `<g class="affe-augen"><ellipse cx="-14" cy="-6" rx="6" ry="8" fill="#15130f"/><ellipse cx="14" cy="-6" rx="6" ry="8" fill="#15130f"/><circle cx="-12" cy="-9" r="2.4" fill="#fff"/><circle cx="16" cy="-9" r="2.4" fill="#fff"/></g>` +
    `<circle cx="-4" cy="8" r="1.9" fill="#15130f"/><circle cx="4" cy="8" r="1.9" fill="#15130f"/>` +
    `<path d="M-19 16Q0 24 19 16 15 35 0 35-15 35-19 16Z" fill="#7a1526"/><path d="M-9 31Q0 23 9 31 5 35 0 35-5 35-9 31Z" fill="#ff7d8c"/><path d="M-15 18Q0 24 15 18l-1 4Q0 27-14 22Z" fill="#fff"/></g>`;
}

export function affe(pose: Pose, farbe: Farbe, hand?: InDerHand): { svg: string; breite: number; hoehe: number } {
  const [fell, haut] = farbe === 'rosa' ? ['#ff77ab', '#ffdcc7'] : ['#1b1714', '#d99f6c'];
  const linien = (l: Linie[]) =>
    `<g fill="none" stroke-linecap="round" stroke-linejoin="round">${l.map(([d, b]) => `<path d="${d}" stroke="${GELB}" stroke-width="${b + KONTUR * 2}"/>`).join('')}${l.map(([d, b]) => `<path d="${d}" stroke="${fell}" stroke-width="${b}"/>`).join('')}</g>`;
  const flaeche = ([cx, cy, rx, ry]: Ellipse, fuellung: string, kontur = true) =>
    `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fuellung}"${kontur ? ` stroke="${GELB}" stroke-width="${KONTUR * 2}" paint-order="stroke"` : ''}/>`;
  const griff = (x: number, y: number) =>
    `${flaeche([x, y, 14, 12], haut)}<path d="M${x - 5} ${y - 4}v10M${x + 4} ${y - 4}v10" stroke="#8a5a34" stroke-width="2.4" stroke-linecap="round"/>`;
  const halten = (x: number, y: number, dreh: number) =>
    hand ? `<g transform="translate(${x} ${y}) rotate(${dreh})${hand === 'banane' ? ' scale(.72)' : ''}">${hand === 'banane' ? banane : cocktail}</g>` : '';

  // Affe, der über eine Kante schaut: Kopf und Hände getrennt, damit die Hände
  // vor der Kante liegen können und der Kopf dahinter.
  if (pose === 'kopf') return { breite: 200, hoehe: 126, svg: kopf(100, 78, 0, fell, haut) };
  if (pose === 'haende') return { breite: 200, hoehe: 126, svg: griff(26, 108) + griff(174, 108) };
  if (pose === 'schwanz') {
    return {
      breite: 200, hoehe: 330,
      svg: linien([['M116 22C120 2 94 0 96 22 98 58 128 66 106 116', 11], ['M80 128C54 92 40 104 34 128', 22], ['M120 128C146 92 160 104 166 128', 22]]) +
        flaeche([32, 136, 11, 17], haut) + flaeche([168, 136, 11, 17], haut) +
        linien([['M74 176C36 206 40 246 44 284', 20], ['M126 176C164 206 160 246 156 284', 20]]) +
        halten(42, 304, 200) + flaeche([44, 292, 12, 13], haut) + flaeche([156, 292, 12, 13], haut) +
        flaeche([100, 152, 40, 50], fell) + flaeche([100, 146, 26, 35], haut, false) + kopf(100, 236, 180, fell, haut),
    };
  }
  return {
    breite: 200, hoehe: 336,
    svg: linien([['M116 262C136 306 186 300 182 262 178 236 150 244 158 264', 10], ['M100 18C102 70 128 100 124 190', 21]]) +
      linien([['M84 258C72 280 62 286 60 308', 23], ['M114 260C122 284 132 288 138 302', 23]]) +
      flaeche([51, 316, 19, 11], haut) + flaeche([148, 310, 19, 11], haut) +
      linien([['M76 206C44 234 10 222 4 190', 20]]) + (hand === 'cocktail' ? halten(0, 152, -8) : halten(2, 160, -62)) + flaeche([4, 184, 12, 12], haut) +
      flaeche([99, 224, 40, 50], fell) + flaeche([97, 232, 26, 34], haut, false) + kopf(92, 142, -6, fell, haut) + griff(100, 15),
  };
}

/** Palmwedel, wächst von 0/0 nach rechts unten. Länge etwa 420. */
export function palmwedel(farbe: string) {
  const P = [[0, 0], [170, -30], [400, 130]];
  const punkt = (t: number) => [0, 1].map((k) => (1 - t) ** 2 * P[0][k] + 2 * t * (1 - t) * P[1][k] + t * t * P[2][k]);
  let blaetter = '';
  const n = 17;
  for (let i = 1; i <= n; i++) {
    const t = i / n;
    const [x, y] = punkt(t);
    const [x2, y2] = punkt(Math.min(1, t + 0.01));
    const [x1, y1] = punkt(t - 0.01);
    const richtung = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
    const l = 40 + 125 * Math.sin(Math.PI * (0.18 + 0.72 * t));
    for (const s of [-1, 1]) {
      const w = richtung + s * (68 - 46 * t);
      blaetter += `<path transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${w.toFixed(1)})" d="M0 0Q${(l * 0.45).toFixed(0)} ${s * -11} ${l.toFixed(0)} ${s * 9}Q${(l * 0.45).toFixed(0)} ${s * 9} 0 0Z"/>`;
    }
  }
  return `<g fill="${farbe}">${blaetter}<path d="M0 0Q170-30 400 130" fill="none" stroke="${farbe}" stroke-width="5"/></g>`;
}
