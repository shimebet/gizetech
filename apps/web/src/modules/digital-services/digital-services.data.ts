import type {
  DigitalService,
  ServiceCategory
} from './digital-services.types';

export const serviceCategories:
  Array<'All' | ServiceCategory> = [
    'All',
    'Government',
    'Finance',
    'Business',
    'Education',
    'Utilities'
  ];

export const digitalServices: DigitalService[] = [
  {
    id: 1,
    title: 'Digital Document Guidance',
    category: 'Government',
    summary:
      'Explore general information about digital document workflows.',
    description: [
      'Digital document services can simplify access to forms, guidance and administrative processes.',
      'This demonstration page explains a possible digital service experience.',
      'No government application is submitted through this module.'
    ],
    status: 'Information Only',
    featured: true,
    requirements: [
      'Review the relevant official requirements',
      'Use the authorized service provider for real applications'
    ]
  },
  {
    id: 2,
    title: 'Digital Payment Overview',
    category: 'Finance',
    summary:
      'Learn about digital payment channels and their common uses.',
    description: [
      'Digital payments can support convenient transactions through authorized providers.',
      'This sample service provides general information about payment channels.',
      'No account access or financial transaction is supported.'
    ],
    status: 'Demo',
    featured: true,
    requirements: [
      'No payment details required',
      'Demonstration only'
    ]
  },
  {
    id: 3,
    title: 'Business Registration Guide',
    category: 'Business',
    summary:
      'Explore a sample business registration information workflow.',
    description: [
      'Business registration processes depend on the relevant jurisdiction and authority.',
      'This page illustrates how guidance could be presented in a digital service catalog.',
      'It is not an official registration service.'
    ],
    status: 'Information Only',
    requirements: [
      'Consult the appropriate registration authority',
      'Confirm current official documentation'
    ]
  },
  {
    id: 4,
    title: 'Online Learning Services',
    category: 'Education',
    summary:
      'Discover potential online learning and digital education services.',
    description: [
      'Digital learning platforms can provide access to courses, resources and educational tools.',
      'This demonstration describes a possible education service experience.',
      'Enrollment and certification are not available in this phase.'
    ],
    status: 'Coming Soon',
    featured: true,
    requirements: [
      'Service integration pending'
    ]
  },
  {
    id: 5,
    title: 'Utility Bill Information',
    category: 'Utilities',
    summary:
      'Explore how digital utility billing information could be organized.',
    description: [
      'Utility services may provide billing information and payment options through authorized channels.',
      'This page demonstrates a possible service information interface.',
      'No utility account lookup or bill payment is performed.'
    ],
    status: 'Coming Soon',
    requirements: [
      'Official provider integration required'
    ]
  },
  {
    id: 6,
    title: 'Small Business Digital Tools',
    category: 'Business',
    summary:
      'Explore tools for organizing small business activities.',
    description: [
      'Digital tools can support planning, customer communication and basic business organization.',
      'This fictional service illustrates a future business support feature.',
      'No customer business records are collected.'
    ],
    status: 'Demo',
    requirements: [
      'No account required for this demonstration'
    ]
  },
  {
    id: 7,
    title: 'Financial Literacy Resources',
    category: 'Finance',
    summary:
      'Explore general educational content about personal finance.',
    description: [
      'Financial literacy resources can explain budgeting, saving and common financial concepts.',
      'This demonstration provides general educational information only.',
      'It does not provide individualized financial advice.'
    ],
    status: 'Information Only',
    requirements: [
      'No personal financial information required'
    ]
  },
  {
    id: 8,
    title: 'Digital Skills Resources',
    category: 'Education',
    summary:
      'Explore introductory resources for building digital skills.',
    description: [
      'Digital skills can support participation in education and work.',
      'This sample service introduces a future learning resource catalog.',
      'Interactive courses will require later development.'
    ],
    status: 'Demo',
    requirements: [
      'No registration required for demonstration content'
    ]
  }
];