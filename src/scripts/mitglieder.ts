// Baut den Mitgliederbereich nach der Anmeldung auf. Alle Inhalte kommen von
// /api/mitglieder; hier und im übrigen Repo stehen keine internen Daten.
type Inhalt = {
  dokumente: { gruppe: string; dateien: { id: string; titel: string; stand: string }[] }[];
  kalender: Kalenderjahr[];
  aufraeumgruppen: { name: string; mitglieder: string[] }[];
  wirtsteams: string[][];
  organisation: { bereiche: { titel: string; leitung: [string, string][]; aufgaben: [string, string[]][] }[]; veranstaltungen: [string, string[]][] };
  mails: { gruppe: string; adressen: { mail: string; an: string }[] }[];
};
type Kalenderjahr = { jahr: number; ferien: [string, string][]; tage: [string, Art, string][] };
type Art = 'v' | 'a' | 'g' | 'f' | 's';

type Kind = Node | string | false | undefined;
function el<K extends keyof HTMLElementTagNameMap>(name: K, klasse = '', kinder: Kind[] = [], attribute: Record<string, string> = {}) {
  const e = document.createElement(name);
  if (klasse) e.className = klasse;
  for (const [k, v] of Object.entries(attribute)) e.setAttribute(k, v);
  e.append(...kinder.filter((k): k is Node | string => !!k));
  return e;
}
const und = (namen: string[]) => (namen.length > 1 ? `${namen.slice(0, -1).join(', ')} & ${namen[namen.length - 1]}` : namen[0]);
const zwei = (n: number) => String(n).padStart(2, '0');

const h3 = 'text-2xl leading-tight';
const karte = 'card min-w-0 p-5 md:p-6';

function abschnitt(id: string, titel: string, kinder: Kind[], text?: string) {
  return el('section', 'mt-12 scroll-mt-20 flex flex-col gap-6 pt-8', [
    el('div', 'flex flex-col gap-2', [el('h2', 'text-[clamp(26px,8vw,36px)] md:text-[52px]', [titel], { id: `${id}-titel` }), text && el('p', 'max-w-[720px] text-[17px] leading-relaxed text-muted', [text])]),
    ...kinder,
  ], { id, 'aria-labelledby': `${id}-titel` });
}

function dokumente(d: Inhalt['dokumente']) {
  return d.map((g) => el('div', 'flex flex-col gap-4', [
    el('h3', h3, [g.gruppe]),
    el('ul', 'grid gap-4 sm:grid-cols-2 xl:grid-cols-4', g.dateien.map((f) => el('li', '', [
      el('a', 'card group flex h-full items-center gap-4 p-5 text-ink no-underline hover:border-ink', [
        el('span', 'flex h-14 w-12 flex-none items-end justify-center rounded-lg bg-accent pb-2 text-xs font-bold text-card', ['PDF'], { 'aria-hidden': 'true' }),
        el('span', 'flex min-w-0 flex-col', [
          el('span', 'text-lg leading-tight font-bold hyphens-auto group-hover:text-accent', [f.titel]),
          el('span', 'text-sm text-muted', [f.stand]),
          el('span', 'mt-1 text-sm font-semibold text-accent underline', ['Herunterladen']),
        ]),
      ], { href: `/api/mitglieder/datei/${f.id}`, download: '' }),
    ]))),
  ]));
}

const MONATE = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
const TAGE = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
const WOCHE = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
const ARTEN: Record<Art, { name: string; farbe: string }> = {
  v: { name: 'Veranstaltung', farbe: 'bg-accent text-card' },
  a: { name: 'Auf- und Abbau', farbe: 'bg-ink text-paper' },
  g: { name: 'Geburtstag', farbe: 'bg-[#2f7d4f] text-white' },
  f: { name: 'Feiertag', farbe: 'bg-[#f4c4b4] text-ink' },
  s: { name: 'Sonstiges', farbe: 'bg-[#dcc48c] text-ink' },
};

function kalender(jahre: Kalenderjahr[]) {
  const legende = el('ul', 'flex flex-wrap gap-x-5 gap-y-2 text-[15px]', [
    ...Object.values(ARTEN).map((a) => el('li', 'flex items-center gap-2', [el('span', `h-4 w-4 rounded-full ${a.farbe}`), a.name])),
    el('li', 'flex items-center gap-2', [el('span', 'h-4 w-4 rounded-sm bg-line'), 'Schulferien']),
  ]);
  const blaetter = jahre.map(monatsblaetter);
  const knoepfe = jahre.map((k) => el('button', 'min-h-11 cursor-pointer rounded-full px-6 font-display text-lg font-extrabold hover:bg-hell aria-pressed:bg-ink aria-pressed:text-paper', [String(k.jahr)], { type: 'button' }));
  const zeige = (i: number) => {
    blaetter.forEach((b, j) => { b.hidden = j !== i; });
    knoepfe.forEach((b, j) => b.setAttribute('aria-pressed', String(j === i)));
  };
  knoepfe.forEach((b, i) => b.addEventListener('click', () => zeige(i)));
  zeige(jahre.length - 1);
  return [el('div', 'flex self-start rounded-full border-[1.5px] border-ink p-1', knoepfe, { role: 'group', 'aria-label': 'Jahr wählen' }), legende, ...blaetter];
}

function monatsblaetter(k: Kalenderjahr) {
  return el('ol', 'grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4', MONATE.map((name, m) => {
    const eintraege = k.tage.filter(([t]) => Number(t.slice(0, 2)) === m + 1);
    const leer = (new Date(k.jahr, m, 1).getDay() + 6) % 7;
    const anzahl = new Date(k.jahr, m + 1, 0).getDate();
    const felder = Array.from({ length: anzahl }, (_, i) => {
      const md = `${zwei(m + 1)}-${zwei(i + 1)}`;
      const art = eintraege.find(([t]) => t === md)?.[1];
      const ferien = k.ferien.some(([von, bis]) => von <= md && md <= bis);
      const feld = el('span', `flex h-7 items-center justify-center ${ferien ? 'bg-line/70' : ''}`, [
        el('span', `flex h-7 w-7 items-center justify-center rounded-full ${art ? `font-bold ${ARTEN[art].farbe}` : ''}`, [String(i + 1)]),
      ]);
      if (i === 0) feld.style.gridColumnStart = String(leer + 1);
      return feld;
    });
    return el('li', `${karte} flex flex-col gap-4`, [
      el('h3', h3, [name]),
      el('div', 'grid grid-cols-7 gap-y-1 text-center text-xs text-muted', [...WOCHE.map((t) => el('span', 'pb-1 font-bold', [t])), ...felder], { 'aria-hidden': 'true' }),
      el('ul', 'flex flex-col gap-1.5 border-t border-line pt-4 text-[15px] leading-snug', eintraege.map(([t, art, titel]) => {
        const tag = Number(t.slice(3));
        return el('li', 'flex items-baseline gap-2.5', [
          el('span', `h-2.5 w-2.5 flex-none rounded-full ${ARTEN[art].farbe}`),
          el('span', 'w-[52px] flex-none text-muted', [`${TAGE[new Date(k.jahr, m, tag).getDay()]} ${tag}.`]),
          el('span', art === 'v' || art === 'a' ? 'min-w-0 font-bold' : 'min-w-0', [titel, el('span', 'sr-only', [` (${ARTEN[art].name})`])]),
        ]);
      })),
    ]);
  }), { 'aria-label': `Jahreskalender ${k.jahr}` });
}

const wirtsteams = (teams: string[][]) => [
  el('ol', 'grid gap-3 sm:grid-cols-2 lg:grid-cols-3', teams.map((t, i) => el('li', 'card flex items-center gap-4 p-4', [
    el('span', 'flex h-11 w-11 flex-none items-center justify-center rounded-full bg-ink font-display text-lg font-extrabold text-paper', [String(i + 1)], { 'aria-hidden': 'true' }),
    el('span', 'min-w-0 text-[17px] leading-snug font-bold', [und(t)]),
  ]))),
];

const aufraeumgruppen = (gruppen: Inhalt['aufraeumgruppen']) => [
  el('div', 'grid gap-4 md:grid-cols-2', gruppen.map((g) => el('div', karte, [
    el('h3', h3, [g.name]),
    el('ul', 'mt-4 grid gap-x-6 text-[17px] min-[430px]:grid-cols-2', g.mitglieder.map((n) => el('li', 'border-t border-line py-2', [n]))),
  ]))),
];

const zeilen = (paare: [string, string[]][]) => el('dl', 'flex flex-col', paare.map(([was, wer]) => el('div', 'flex flex-col border-t border-line py-2.5', [
  el('dt', 'text-sm text-muted', [was]),
  el('dd', 'text-[17px] leading-snug font-semibold', [und(wer)]),
])));

function organisation(o: Inhalt['organisation']) {
  return [
    el('div', 'grid items-start gap-4 md:grid-cols-2 xl:grid-cols-4', o.bereiche.map((b) => el('div', `${karte} flex flex-col gap-4`, [
      el('h3', h3, [b.titel]),
      b.leitung.length > 0 && el('div', 'flex flex-col gap-2 rounded-2xl bg-ink p-4 text-paper', b.leitung.map(([rolle, name]) => el('p', 'flex flex-col', [
        el('span', 'text-sm text-night-muted', [rolle]), el('span', 'font-display text-xl leading-tight font-extrabold', [name]),
      ]))),
      zeilen(b.aufgaben),
    ]))),
    el('h3', `${h3} mt-6`, ['Veranstaltungen und Projekte']),
    el('dl', 'card overflow-hidden', o.veranstaltungen.map(([was, wer]) => el('div', 'grid gap-x-6 gap-y-1 border-b border-line px-5 py-4 last:border-0 md:grid-cols-[260px_1fr] md:px-6', [
      el('dt', 'font-display text-lg leading-tight font-extrabold', [was]),
      el('dd', 'text-[17px] leading-snug', [und(wer)]),
    ]))),
  ];
}

function mails(gruppen: Inhalt['mails']) {
  const suche = el('input', 'field max-w-[460px] bg-card', [], { type: 'search', placeholder: 'Adresse oder Name', 'aria-label': 'E-Mail-Adressen durchsuchen' });
  const nichts = el('p', 'text-muted', ['Keine passende Adresse gefunden.'], { hidden: '', role: 'status' });
  const bloecke = gruppen.map((g) => {
    // Reine Weiterleitungen auf private Postfächer brauchen keine zweite Spalte.
    const kurz = g.adressen.every((a) => a.an === 'privat');
    const reihen = g.adressen.map((a) => {
      const link = el('a', 'link [overflow-wrap:anywhere]', [a.mail], { href: `mailto:${a.mail}` });
      if (kurz) return { reihe: el('li', 'min-w-0 border-t border-line py-2.5', [link]), text: a.mail.toLowerCase() };
      const reihe = el('tr', 'block border-b border-line px-5 py-3 last:border-0 md:table-row md:p-0', [
        el('td', 'block align-top md:table-cell md:w-[420px] md:border-b md:border-line md:px-6 md:py-3', [link]),
        el('td', 'block align-top [overflow-wrap:anywhere] text-[15px] leading-relaxed text-muted md:table-cell md:border-b md:border-line md:px-6 md:py-3', [a.an]),
      ]);
      return { reihe, text: `${a.mail} ${a.an}`.toLowerCase() };
    });
    const block = el('div', 'flex flex-col gap-4', [
      el('h3', h3, [g.gruppe]),
      kurz ? el('ul', `${karte} grid gap-x-6 sm:grid-cols-2 lg:grid-cols-3`, reihen.map((r) => r.reihe)) : el('div', 'card overflow-hidden', [el('table', 'w-full text-left', [
        el('thead', 'hidden bg-hell md:table-header-group', [el('tr', '', [el('th', 'px-6 py-3', ['E-Mail'], { scope: 'col' }), el('th', 'px-6 py-3', ['Weiterleitung'], { scope: 'col' })])]),
        el('tbody', 'block md:table-row-group', reihen.map((r) => r.reihe)),
      ])]),
    ]);
    return { block, reihen };
  });
  suche.addEventListener('input', () => {
    const q = suche.value.trim().toLowerCase();
    let treffer = 0;
    for (const { block, reihen } of bloecke) {
      const passend = reihen.filter((r) => (r.reihe.hidden = !r.text.includes(q), !r.reihe.hidden));
      block.hidden = passend.length === 0;
      treffer += passend.length;
    }
    nichts.hidden = treffer > 0;
  });
  return [suche, nichts, ...bloecke.map((b) => b.block)];
}

export function baue(d: Inhalt) {
  const teile = [
    abschnitt('dokumente', 'Dokumente', dokumente(d.dokumente)),
    abschnitt('jahreskalender', 'Jahreskalender', kalender(d.kalender), 'Bitte nicht an Dritte weitergeben. Änderungen sind kurzfristig möglich.'),
    abschnitt('wirtsteams', 'Wirtsteams', wirtsteams(d.wirtsteams)),
    abschnitt('aufraeumgruppen', 'Aufräumgruppen', aufraeumgruppen(d.aufraeumgruppen)),
    abschnitt('organisation', 'Organisationsstruktur', organisation(d.organisation)),
    abschnitt('mails', 'E-Mail-Adressen', mails(d.mails)),
  ];
  const nav = el('nav', 'mt-8 flex flex-wrap gap-2', teile.map((t) => el('a', 'inline-flex min-h-11 items-center rounded-full border-[1.5px] border-line-strong bg-card px-4 font-semibold text-ink no-underline hover:border-ink', [t.querySelector('h2')!.textContent!], { href: `#${t.id}` })), { 'aria-label': 'Bereiche' });
  return [nav, ...teile];
}
