// Monatsansicht unter „Veranstaltungen“: vom aktuellen Monat bis zum letzten
// Fest, jedes Fest genau einmal. Baut dasselbe HTML beim Bauen der Seite und,
// sobald ein neuer Tag begonnen hat, im Browser.
const MONATE = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];

export type Eintrag = { titel: string; datum: string; ende: string; wann: string; href?: string; ungewiss?: boolean };

const zwei = (n: number) => String(n).padStart(2, '0');

/** `termine` aufsteigend sortiert, `heute` als JJJJ-MM-TT. */
export function monatsansicht(termine: Eintrag[], heute: string) {
  const offen = termine.filter((t) => t.ende >= heute);
  const liste = offen.filter((t, i) => !t.ungewiss && offen.findIndex((x) => x.titel === t.titel) === i);
  const nummer = (iso: string) => Number(iso.slice(0, 4)) * 12 + Number(iso.slice(5, 7)) - 1;
  const von = nummer(heute);
  const bis = Math.max(von, ...liste.map((t) => nummer(t.ende)));
  let html = '';
  for (let n = von; n <= bis; n++) {
    const jahr = Math.floor(n / 12);
    const m = n % 12;
    const feste = liste.filter((t) => nummer(t.datum) === n);
    // Leere Felder vor dem Ersten, damit die Woche mit Montag beginnt.
    const start = ((new Date(jahr, m, 1).getDay() + 6) % 7) + 1;
    let tage = '';
    for (let t = 1; t <= new Date(jahr, m + 1, 0).getDate(); t++) {
      const iso = `${jahr}-${zwei(m + 1)}-${zwei(t)}`;
      const fest = liste.some((x) => x.datum <= iso && iso <= x.ende);
      tage += `<span${t === 1 ? ` style="grid-column-start:${start}"` : ''} class="mx-auto flex aspect-square w-full max-w-7 items-center justify-center rounded-full${fest ? ' bg-ink font-bold text-paper' : iso === heute ? ' ring-[1.5px] ring-ink ring-inset font-bold text-ink' : ''}">${t}</span>`;
    }
    const eintraege = feste.map((t) => `<li class="flex flex-col"><span class="text-[13px] text-muted">${t.wann}</span>${t.href ? `<a href="${t.href}" class="font-bold text-ink hyphens-auto">${t.titel}</a>` : `<span class="font-bold hyphens-auto">${t.titel}</span>`}</li>`).join('');
    html += `<li class="min-w-0 flex-col gap-3 rounded-2xl border p-3 ${feste.length ? 'flex border-line-strong bg-card' : 'hidden border-line md:flex'}">
      <h3 class="flex flex-wrap items-baseline gap-x-1.5 text-lg leading-none${feste.length ? '' : ' text-muted'}">${MONATE[m]} <span class="font-sans text-[13px] font-semibold tracking-normal text-muted">${jahr}</span></h3>
      <div aria-hidden="true" class="grid grid-cols-7 gap-y-0.5 text-center text-[11px] text-muted">${tage}</div>
      ${eintraege && `<ul class="flex flex-col gap-2 border-t border-line pt-3 text-sm leading-snug">${eintraege}</ul>`}
    </li>`;
  }
  return html;
}
