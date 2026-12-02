export type EntertainmentCategory =
  | 'Movies'
  | 'Music'
  | 'TV'
  | 'Events';

export type EntertainmentItem = {
  id: number;
  title: string;
  category: EntertainmentCategory;
  summary: string;
  description: string[];
  date: string;
  featured?: boolean;
  duration?: string;
  creator?: string;
};