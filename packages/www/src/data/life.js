// The three "off the clock" panels of the Life section, in display order.
// `image` is optional: a panel without one shows its FontAwesome `icon`.
export const lifeItems = [
  {
    id: 'emwhit',
    title: 'The Emwhit Project',
    tagline: 'an independent music project.',
    description:
      'Solo and self-taught, The Emwhit Project is my music side passion, giving me a way to share my voice. It is my creative, expressive outlet, a counterweight to the logical, problem-oriented world of my career.',
    tags: ['Vocals', 'GarageBand', 'Songwriting'],
    href: 'https://emwhitproject.com',
    hrefLabel: 'Website',
    image: '/images/emwhit-screenshot.png',
  },
  {
    id: 'brewdocs',
    title: 'BrewDocs',
    tagline: 'a handbook, toolkit, and brew day app for homebrewers.',
    description:
      'BrewDocs is a digital homebrewing brew day application and a side project of mine. Still in progress but deployed as a demo, it combines my love of software engineering with my homebrewing hobby while giving me a place to practice and learn technology in a real context.',
    tags: ['React', 'TanStack', 'Daisy UI', 'Tailwind', 'Astro'],
    href: 'https://brewdocs.beer',
    hrefLabel: 'Website',
    image: '/images/brewdocs.png',
  },
  {
    id: 'nat20',
    title: 'Nat 20 and Chill',
    tagline: 'a tabletop side quest.',
    description:
      'Placeholder copy: a couple of sentences about what Nat 20 and Chill is, who it is for, and where it lives.',
    tags: ['Tabletop'],
    href: null,
    hrefLabel: null,
    image: null,
    icon: 'fa-solid fa-dice-d20',
  },
];
