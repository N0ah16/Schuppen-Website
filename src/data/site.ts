export const verein = {
  name: 'Amitié-Club Alleshausen e.V.',
  kurz: 'Amitié-Club',
  strasse: 'Obere Torgasse 5',
  ort: '88422 Alleshausen',
  gruendung: 1972,
  vorstand: [
    // amt: Bezeichnung laut Vereinsregister (fürs Impressum)
    { name: 'Jonas Spoth', rolle: '1. Vorstand', amt: 'Vorsitzender' },
    { name: 'Daniel Rettich', rolle: '2. Vorstand', amt: 'stellvertretender Vorsitzender' },
  ],
  register: { gericht: 'Amtsgericht Ulm', nummer: 'VR 720704' },
  // Wirtschafts-Identifikationsnummer, immer mit dem Unterscheidungsmerkmal am Ende
  widNr: 'DE425765648-00001',
  mail: {
    vorstand: 'vorstandschaft@amitie-club.de',
  },
  social: {
    instagram: 'https://www.instagram.com/amitie_club_1972/',
    instagramHandle: '@amitie_club_1972',
  },
};

export const navigation = [
  { href: '/', label: 'Start' },
  { href: '/ueber-uns', label: 'Über uns' },
  { href: '/veranstaltungen', label: 'Veranstaltungen' },
  { href: '/stehtische', label: 'Stehtischverleih' },
  { href: '/kontakt', label: 'Kontakt' },
];
