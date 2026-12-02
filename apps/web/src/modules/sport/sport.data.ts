import type {
  SportMatch, SportArticle, SportCategory
} from './sport.types';

export const sportCategories: Array<'All' | SportCategory> = [
  'All',
  'Football',
  'Basketball',
  'Athletics',
  'Other'
];

// Fictional demonstration data. Not real match results.
export const matches: SportMatch[] = [
  {
    id: 1,
    sport: 'Football',
    competition: 'Demo Football League',
    homeTeam: 'Blue City FC',
    awayTeam: 'Green Valley FC',
    homeScore: 2,
    awayScore: 1,
    date: '2026-11-20',
    time: '16:00',
    status: 'finished'
  },
  {
    id: 2,
    sport: 'Football',
    competition: 'Demo Football League',
    homeTeam: 'Capital United',
    awayTeam: 'Eastern Stars',
    date: '2026-12-02',
    time: '18:30',
    status: 'scheduled'
  },
  {
    id: 3,
    sport: 'Basketball',
    competition: 'Demo Basketball Cup',
    homeTeam: 'City Hoopers',
    awayTeam: 'Mountain Eagles',
    homeScore: 86,
    awayScore: 79,
    date: '2026-11-19',
    time: '19:00',
    status: 'finished'
  },
  {
    id: 4,
    sport: 'Basketball',
    competition: 'Demo Basketball Cup',
    homeTeam: 'River Giants',
    awayTeam: 'Metro Lions',
    date: '2026-12-04',
    time: '20:00',
    status: 'scheduled'
  },
  {
    id: 5,
    sport: 'Athletics',
    competition: 'Demo Athletics Challenge',
    homeTeam: 'Team Horizon',
    awayTeam: 'Team Summit',
    date: '2026-12-06',
    time: '09:00',
    status: 'scheduled'
  },
  {
    id: 6,
    sport: 'Football',
    competition: 'Demo Regional Cup',
    homeTeam: 'Northern FC',
    awayTeam: 'Southern FC',
    homeScore: 0,
    awayScore: 0,
    date: '2026-11-18',
    time: '15:00',
    status: 'finished'
  }
];

export const sportArticles: SportArticle[] = [
  {
    id: 1,
    title: 'Digital Platforms Transform Sports Coverage',
    sport: 'Football',
    summary: 'Exploring new ways fans can follow teams and competitions.',
    date: '2026-11-20',
    author: 'Gize Tech Editorial',
    readingMinutes: 3,
    content: [
      'Digital platforms are changing how audiences discover sports stories and follow competitions.',
      'A modern sports experience can combine fixtures, results, standings and editorial coverage in one accessible destination.',
      'Mobile-friendly layouts help supporters move between match information and relevant articles.',
      'This fictional demonstration article illustrates the planned Gize Tech Sport experience.'
    ]
  },
  {
    id: 2,
    title: 'Basketball Training and Youth Development',
    sport: 'Basketball',
    summary: 'How structured training can support young athletes.',
    date: '2026-11-19',
    author: 'Gize Tech Editorial',
    readingMinutes: 3,
    content: [
      'Youth basketball development benefits from consistent practice, appropriate coaching and fundamental skill development.',
      'Training can combine ball handling, passing, shooting, teamwork and game awareness.',
      'Coaches can encourage progress by adapting exercises to each group.',
      'This demonstration article does not report on a real basketball program.'
    ]
  },
  {
    id: 3,
    title: 'Athletics and the Importance of Preparation',
    sport: 'Athletics',
    summary: 'Training, consistency and recovery in athletic performance.',
    date: '2026-11-18',
    author: 'Gize Tech Editorial',
    readingMinutes: 3,
    content: [
      'Preparation is important for participation in athletics across running, jumping and throwing events.',
      'A balanced routine can include technique, progressive conditioning, recovery and suitable rest.',
      'Training records help athletes and coaches observe progress over time.',
      'This is educational demonstration content rather than a real competition report.'
    ]
  },
  {
    id: 4,
    title: 'Building Better Match-Day Experiences',
    sport: 'Football',
    summary: 'How thoughtful digital design helps supporters explore fixtures and results.',
    date: '2026-11-17',
    author: 'Gize Tech Editorial',
    readingMinutes: 2,
    content: [
      'A useful match-day interface helps supporters find information without unnecessary steps.',
      'Readable scores, clear status labels and accessible fixture lists are essential.',
      'Dedicated match pages can support future statistics and event timelines.',
      'This sample article describes a product design concept.'
    ]
  },
  {
    id: 5,
    title: 'Community Sports and Participation',
    sport: 'Other',
    summary: 'Exploring how accessible activities encourage community involvement.',
    date: '2026-11-16',
    author: 'Gize Tech Editorial',
    readingMinutes: 2,
    content: [
      'Community sports can create opportunities for recreation and social connection.',
      'Accessible facilities and welcoming programs can help people participate.',
      'Digital platforms can make event details easier to discover.',
      'This article is fictional editorial demonstration content.'
    ]
  },
  {
    id: 6,
    title: 'Understanding Basketball Teamwork',
    sport: 'Basketball',
    summary: 'Communication, positioning and shared decisions on the court.',
    date: '2026-11-15',
    author: 'Gize Tech Editorial',
    readingMinutes: 2,
    content: [
      'Basketball teamwork involves more than individual scoring ability.',
      'Players can develop coordination through communication, passing and defensive positioning.',
      'Team exercises help participants understand their roles.',
      'This is a fictional sample article for interface testing.'
    ]
  }
];