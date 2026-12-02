export type SportCategory =
  | 'Football'
  | 'Basketball'
  | 'Athletics'
  | 'Other';

export type MatchStatus =
  | 'scheduled'
  | 'live'
  | 'finished';

export type SportMatch = {
  id: number;
  sport: SportCategory;
  competition: string;
  homeTeam: string;
  awayTeam: string;
  homeScore?: number;
  awayScore?: number;
  date: string;
  time: string;
  status: MatchStatus;
};

export type SportArticle = {
  id: number;
  title: string;
  sport: SportCategory;
  summary: string;
  date: string;
  author?: string;
  readingMinutes?: number;
  content?: string[];
};