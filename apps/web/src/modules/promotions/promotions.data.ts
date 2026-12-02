import type {
  PromotionCampaign,
  PromotionCategory,
  PromotionStatus
} from './promotions.types';

export const promotionCategories:
  Array<'All' | PromotionCategory> = [
    'All',
    'Technology',
    'Training',
    'Business',
    'Marketplace',
    'Digital Services'
  ];

// Demonstration campaigns only.
// Dates are relative to the viewer's current local date.
// No campaign represents a redeemable commercial offer.

function dateOffset(days: number): string {
  const date = new Date();

  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() + days);

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

export const promotionCampaigns: PromotionCampaign[] = [
  {
    id: 1,
    title: 'Digital Skills Awareness Campaign',
    category: 'Training',
    summary:
      'Explore the importance of practical digital skills.',
    description: [
      'This demonstration campaign highlights digital learning.',
      'It showcases future training opportunities on Gize Tech.',
      'No registration benefit or discount is currently offered.'
    ],
    startDate: dateOffset(-5),
    endDate: dateOffset(20),
    featured: true,
    highlights: [
      'Digital skills awareness',
      'Training program discovery',
      'Career development information'
    ],
    terms: [
      'Demonstration campaign only',
      'No enrollment or promotional benefit is available',
      'Content may change before public launch'
    ]
  },
  {
    id: 2,
    title: 'Technology Innovation Spotlight',
    category: 'Technology',
    summary:
      'Discover technology trends and innovation topics.',
    description: [
      'This sample campaign introduces technology awareness.',
      'It highlights digital products and innovation themes.'
    ],
    startDate: dateOffset(-3),
    endDate: dateOffset(14),
    featured: true,
    highlights: [
      'Technology awareness',
      'Innovation topics',
      'Digital product discovery'
    ],
    terms: [
      'Informational demonstration only',
      'No commercial offer is attached'
    ]
  },
  {
    id: 3,
    title: 'Small Business Growth Initiative',
    category: 'Business',
    summary:
      'Explore business development and entrepreneurship topics.',
    description: [
      'This demonstration introduces small business growth themes.',
      'It presents future possibilities for business-focused content.'
    ],
    startDate: dateOffset(7),
    endDate: dateOffset(35),
    highlights: [
      'Business planning',
      'Entrepreneurship awareness',
      'Customer engagement'
    ],
    terms: [
      'Coming soon',
      'No applications or benefits are currently available'
    ]
  },
  {
    id: 4,
    title: 'Marketplace Discovery Week',
    category: 'Marketplace',
    summary:
      'Preview future marketplace discovery experiences.',
    description: [
      'This sample campaign introduces marketplace concepts.',
      'Buying, selling and transactions are not available here.'
    ],
    startDate: dateOffset(-20),
    endDate: dateOffset(-2),
    highlights: [
      'Marketplace awareness',
      'Product discovery concepts',
      'Seller engagement topics'
    ],
    terms: [
      'Expired demonstration campaign',
      'No products or discounts are redeemable'
    ]
  },
  {
    id: 5,
    title: 'Digital Services Awareness',
    category: 'Digital Services',
    summary:
      'Learn about digital services and online convenience.',
    description: [
      'This demonstration highlights digital service categories.',
      'Service availability depends on future integrations.'
    ],
    startDate: dateOffset(-1),
    endDate: dateOffset(25),
    featured: true,
    highlights: [
      'Digital service discovery',
      'Online convenience awareness',
      'Service information'
    ],
    terms: [
      'Information only',
      'No service transaction is initiated by this campaign'
    ]
  },
  {
    id: 6,
    title: 'Future Career Skills Spotlight',
    category: 'Training',
    summary:
      'Explore professional skills for changing workplaces.',
    description: [
      'This sample campaign focuses on career readiness.',
      'It previews future learning and development content.'
    ],
    startDate: dateOffset(10),
    endDate: dateOffset(40),
    highlights: [
      'Communication skills',
      'Professional development',
      'Career preparation'
    ],
    terms: [
      'Upcoming demonstration',
      'No enrollment is available'
    ]
  }
];

export function getPromotionStatus(
  campaign: PromotionCampaign,
  now: Date = new Date()
): PromotionStatus {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const today = `${year}-${month}-${day}`;

  if (today < campaign.startDate) {
    return 'Upcoming';
  }

  if (today > campaign.endDate) {
    return 'Expired';
  }

  return 'Active';
}

export function formatPromotionDate(
  value: string
): string {
  const [year, month, day] = value.split('-').map(Number);

  return new Date(
    year,
    month - 1,
    day
  ).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
}