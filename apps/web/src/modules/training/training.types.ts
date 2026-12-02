export type TrainingCategory =
  | 'Technology'
  | 'Business'
  | 'Digital Skills'
  | 'Marketing'
  | 'Career';

export type TrainingLevel =
  | 'Beginner'
  | 'Intermediate'
  | 'Advanced';

export type TrainingStatus =
  | 'Demo'
  | 'Coming Soon';

export type TrainingCourse = {
  id: number;
  title: string;
  category: TrainingCategory;
  level: TrainingLevel;
  summary: string;
  description: string[];
  duration: string;
  instructor: string;
  status: TrainingStatus;
  featured?: boolean;
  outcomes: string[];
  curriculum: string[];
};