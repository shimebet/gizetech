import type {
  EntertainmentCategory,
  EntertainmentItem
} from './entertainment.types';

export const entertainmentCategories:
  Array<'All' | EntertainmentCategory> = [
    'All',
    'Movies',
    'Music',
    'TV',
    'Events'
  ];

export const entertainmentItems: EntertainmentItem[] = [
  {
    id: 1,
    title: 'The Future of African Cinema',
    category: 'Movies',
    summary:
      'Exploring storytelling and creativity in contemporary African cinema.',
    description: [
      'African cinema offers a wide range of storytelling traditions, perspectives and creative approaches.',
      'Digital production and distribution tools can help filmmakers reach audiences through new channels.',
      'This fictional editorial feature demonstrates the movie content experience planned for Gize Tech.'
    ],
    date: '2026-11-20',
    featured: true,
    duration: '5 min read',
    creator: 'Gize Tech Editorial'
  },
  {
    id: 2,
    title: 'Emerging Sounds and New Artists',
    category: 'Music',
    summary:
      'Discovering fresh musical ideas and creative expression.',
    description: [
      'Music continues to evolve through collaboration, experimentation and changing audience preferences.',
      'Digital platforms can make it easier for listeners to discover emerging artists and new releases.',
      'This is fictional demonstration content rather than a report about a specific artist.'
    ],
    date: '2026-11-19',
    featured: true,
    duration: '4 min read',
    creator: 'Gize Tech Editorial'
  },
  {
    id: 3,
    title: 'Behind the Scenes of Television Production',
    category: 'TV',
    summary:
      'A closer look at the people and processes behind television programs.',
    description: [
      'Television production brings together writing, directing, acting, filming and post-production.',
      'Planning and teamwork help production teams coordinate complex creative work.',
      'This fictional feature is provided for interface testing.'
    ],
    date: '2026-11-18',
    duration: '3 min read',
    creator: 'Gize Tech Editorial'
  },
  {
    id: 4,
    title: 'Creative Arts Festival',
    category: 'Events',
    summary:
      'A sample event celebrating performance, art and community creativity.',
    description: [
      'Arts festivals can provide opportunities for performers and creators to share their work.',
      'A digital event listing can help audiences discover programs, schedules and participation details.',
      'This festival is fictional and is not an actual scheduled event.'
    ],
    date: '2026-12-10',
    featured: true,
    duration: 'Demo event',
    creator: 'Gize Tech Events'
  },
  {
    id: 5,
    title: 'Independent Filmmaking and Digital Tools',
    category: 'Movies',
    summary:
      'How accessible technology supports creative film projects.',
    description: [
      'Independent filmmakers often work with limited resources while developing original ideas.',
      'Digital editing, production planning and online distribution can support their workflows.',
      'This article is fictional demonstration content.'
    ],
    date: '2026-11-17',
    duration: '4 min read',
    creator: 'Gize Tech Editorial'
  },
  {
    id: 6,
    title: 'Music Production Fundamentals',
    category: 'Music',
    summary:
      'An introduction to recording, arrangement and sound design.',
    description: [
      'Music production involves recording, arranging, editing and mixing audio.',
      'Creative choices in rhythm, instrumentation and sound design shape the listening experience.',
      'This is educational sample content.'
    ],
    date: '2026-11-16',
    duration: '3 min read',
    creator: 'Gize Tech Editorial'
  },
  {
    id: 7,
    title: 'The Evolution of Digital Television',
    category: 'TV',
    summary:
      'How streaming and digital distribution are shaping viewing experiences.',
    description: [
      'Digital television services offer new ways for audiences to access programming.',
      'Search, recommendations and responsive interfaces can improve content discovery.',
      'This fictional article demonstrates a television feature page.'
    ],
    date: '2026-11-15',
    duration: '4 min read',
    creator: 'Gize Tech Editorial'
  },
  {
    id: 8,
    title: 'Community Music Showcase',
    category: 'Events',
    summary:
      'A fictional showcase featuring local creative performances.',
    description: [
      'Community showcases can bring together performers and audiences.',
      'Clear event information can make programs easier to discover.',
      'This is a fictional demonstration event, not a real booking opportunity.'
    ],
    date: '2026-12-15',
    duration: 'Demo event',
    creator: 'Gize Tech Events'
  }
];