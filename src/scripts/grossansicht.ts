// Vergrößert Bilder in einem Fenster über der Seite. Gilt für jeden Link mit
// `data-gross` (siehe Lupe.astro und Galerie.astro). Bilder in derselben
// `data-galerie` lassen sich durchblättern. Ohne JavaScript öffnet der Link das Bild.
let dialog: HTMLDialogElement | undefined;
let ansicht: HTMLImageElement;
let bilder: HTMLAnchorElement[] = [];
let aktuell = 0;

function zeige(i: number) {
  aktuell = (i + bilder.length) % bilder.length;
  ansicht.src = bilder[aktuell].href;
  ansicht.alt = bilder[aktuell].dataset.label ?? '';
}

function baue() {
  dialog = document.createElement('dialog');
  dialog.setAttribute('aria-label', 'Bild vergrößert');
  dialog.className = 'm-auto w-[min(1200px,calc(100%-2rem))] max-w-none bg-transparent p-0 backdrop:bg-ink/90';
  dialog.innerHTML = `<div class="flex flex-col gap-4">
    <img alt="" class="mx-auto max-h-[calc(100dvh-8rem)] max-w-full rounded-[20px]" />
    <div class="flex justify-center gap-2 md:gap-3">
      <button type="button" data-schritt="-1" class="btn btn-outline-light px-5">Zurück</button>
      <button type="button" data-schliessen class="btn btn-light px-5">Schließen</button>
      <button type="button" data-schritt="1" class="btn btn-outline-light px-5">Weiter</button>
    </div>
  </div>`;
  document.body.append(dialog);
  ansicht = dialog.querySelector('img')!;
  dialog.addEventListener('click', (e) => {
    const ziel = e.target as HTMLElement;
    if (ziel.dataset.schritt) zeige(aktuell + Number(ziel.dataset.schritt));
    else if (ziel !== ansicht) dialog!.close();
  });
  dialog.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') zeige(aktuell + 1);
    if (e.key === 'ArrowLeft') zeige(aktuell - 1);
  });
  return dialog;
}

document.addEventListener('click', (e) => {
  const link = (e.target as Element).closest<HTMLAnchorElement>('a[data-gross]');
  // Mit Strg, Umschalt oder Befehlstaste wie gewohnt in neuem Tab öffnen
  if (!link || e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault();
  bilder = [...(link.closest('[data-galerie]')?.querySelectorAll<HTMLAnchorElement>('a[data-gross]') ?? [link])];
  const fenster = dialog ?? baue();
  fenster.querySelectorAll<HTMLElement>('[data-schritt]').forEach((b) => { b.hidden = bilder.length < 2; });
  zeige(bilder.indexOf(link));
  fenster.showModal();
  fenster.querySelector<HTMLElement>('[data-schliessen]')!.focus();
});
