export type PromotionCategory =
  | 'Technology'
  | 'Training'
  | 'Business'
  | 'Marketplace'
  | 'Digital Services';

export type PromotionStatus =
  | 'Upcoming'
  | 'Active'
  | 'Expired';

export type PromotionCampaign = {
  id: number;
  title: string;
  category: PromotionCategory;
  summary: string;
  description: string[];
  startDate: string;
  endDate: string;
  featured?: boolean;
  highlights: string[];
  terms: string[];
};