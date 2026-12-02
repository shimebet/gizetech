export type ServiceCategory =
  | 'Government'
  | 'Finance'
  | 'Business'
  | 'Education'
  | 'Utilities';

export type ServiceStatus =
  | 'Demo'
  | 'Coming Soon'
  | 'Information Only';

export type DigitalService = {
  id: number;
  title: string;
  category: ServiceCategory;
  summary: string;
  description: string[];
  status: ServiceStatus;
  featured?: boolean;
  requirements?: string[];
};