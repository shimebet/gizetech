export type NewsCategory =
  | 'Technology'
  | 'Business'
  | 'Education'
  | 'Entertainment'
  | 'Community';

export type PublicationStatus =
  | 'draft'
  | 'published'
  | 'archived';

export type NewsAuthor = {
  id: string;
  name: string;
};

export type Article = {
  id: number;
  title: string;
  category: NewsCategory;
  summary: string;
  content: string;
  date: string;
  author?: NewsAuthor;
  status?: PublicationStatus;
  imageUrl?: string;
};