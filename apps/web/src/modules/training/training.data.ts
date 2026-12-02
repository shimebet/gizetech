import type {
  TrainingCategory,
  TrainingCourse,
  TrainingLevel
} from './training.types';

export const trainingCategories:
  Array<'All' | TrainingCategory> = [
    'All',
    'Technology',
    'Business',
    'Digital Skills',
    'Marketing',
    'Career'
  ];

export const trainingLevels:
  Array<'All' | TrainingLevel> = [
    'All',
    'Beginner',
    'Intermediate',
    'Advanced'
  ];

export const trainingCourses: TrainingCourse[] = [
  {
    id: 1,
    title: 'Introduction to Web Development',
    category: 'Technology',
    level: 'Beginner',
    summary:
      'Learn foundational concepts of modern website development.',
    description: [
      'This demonstration course introduces web development concepts.',
      'Topics include HTML, CSS, JavaScript and basic frontend workflows.',
      'Interactive lessons and enrollment are not yet available.'
    ],
    duration: '6 weeks',
    instructor: 'Instructor to be assigned',
    status: 'Demo',
    featured: true,
    outcomes: [
      'Understand basic web technologies',
      'Recognize common frontend development tools',
      'Plan a simple website structure'
    ],
    curriculum: [
      'Introduction to the Web',
      'HTML Fundamentals',
      'CSS Fundamentals',
      'JavaScript Basics',
      'Building a Simple Website'
    ]
  },
  {
    id: 2,
    title: 'Digital Marketing Fundamentals',
    category: 'Marketing',
    level: 'Beginner',
    summary:
      'Explore online marketing channels and campaign planning.',
    description: [
      'This demonstration program introduces digital marketing concepts.',
      'It covers audiences, content planning and common online channels.',
      'No instructor-led sessions are currently scheduled.'
    ],
    duration: '4 weeks',
    instructor: 'Instructor to be assigned',
    status: 'Demo',
    featured: true,
    outcomes: [
      'Understand digital marketing channels',
      'Identify target audiences',
      'Outline a basic campaign'
    ],
    curriculum: [
      'Digital Marketing Overview',
      'Audience Research',
      'Content Strategy',
      'Social Media Marketing',
      'Campaign Measurement'
    ]
  },
  {
    id: 3,
    title: 'Essential Computer Skills',
    category: 'Digital Skills',
    level: 'Beginner',
    summary:
      'Build confidence with computers and everyday digital tools.',
    description: [
      'This demonstration course covers foundational computer skills.',
      'It introduces file management, productivity software and online safety.',
      'Practical assessments will be developed in a later phase.'
    ],
    duration: '3 weeks',
    instructor: 'Instructor to be assigned',
    status: 'Demo',
    featured: true,
    outcomes: [
      'Navigate common computer interfaces',
      'Organize files and folders',
      'Apply basic online safety practices'
    ],
    curriculum: [
      'Computer Basics',
      'Files and Folders',
      'Office Productivity',
      'Internet Fundamentals',
      'Digital Safety'
    ]
  },
  {
    id: 4,
    title: 'Small Business Management',
    category: 'Business',
    level: 'Intermediate',
    summary:
      'Explore planning, operations and business organization.',
    description: [
      'This sample course presents essential small business management topics.',
      'It includes business planning, customer service and basic operations.',
      'Enrollment is not available in this phase.'
    ],
    duration: '5 weeks',
    instructor: 'Instructor to be assigned',
    status: 'Coming Soon',
    outcomes: [
      'Develop a basic business plan',
      'Understand common operational processes',
      'Identify performance indicators'
    ],
    curriculum: [
      'Business Planning',
      'Operations Management',
      'Customer Service',
      'Financial Basics',
      'Business Performance'
    ]
  },
  {
    id: 5,
    title: 'React and TypeScript Development',
    category: 'Technology',
    level: 'Advanced',
    summary:
      'Explore component-based frontend development with TypeScript.',
    description: [
      'This demonstration course outlines advanced frontend concepts.',
      'It introduces typed components, state management and application architecture.',
      'Hands-on exercises will be added later.'
    ],
    duration: '8 weeks',
    instructor: 'Instructor to be assigned',
    status: 'Coming Soon',
    outcomes: [
      'Understand typed React components',
      'Organize frontend application modules',
      'Recognize common testing practices'
    ],
    curriculum: [
      'TypeScript Fundamentals',
      'React Components',
      'State and Data Flow',
      'API Integration',
      'Testing and Deployment'
    ]
  },
  {
    id: 6,
    title: 'Career Readiness and Communication',
    category: 'Career',
    level: 'Beginner',
    summary:
      'Develop communication and workplace preparation skills.',
    description: [
      'This sample course focuses on professional development.',
      'It introduces communication, CV preparation and interview readiness.',
      'Live coaching is not available in this phase.'
    ],
    duration: '3 weeks',
    instructor: 'Instructor to be assigned',
    status: 'Demo',
    outcomes: [
      'Prepare a basic professional CV',
      'Understand interview preparation',
      'Practice workplace communication'
    ],
    curriculum: [
      'Career Planning',
      'CV Preparation',
      'Interview Skills',
      'Professional Communication',
      'Workplace Expectations'
    ]
  },
  {
    id: 7,
    title: 'Entrepreneurship Essentials',
    category: 'Business',
    level: 'Beginner',
    summary:
      'Explore business ideas, customers and startup planning.',
    description: [
      'This demonstration course introduces entrepreneurship concepts.',
      'It covers identifying opportunities and planning small ventures.',
      'Mentorship and certification are not yet available.'
    ],
    duration: '4 weeks',
    instructor: 'Instructor to be assigned',
    status: 'Coming Soon',
    outcomes: [
      'Identify business opportunities',
      'Describe customer needs',
      'Draft a basic startup plan'
    ],
    curriculum: [
      'Entrepreneurship Overview',
      'Business Ideas',
      'Customer Discovery',
      'Business Models',
      'Startup Planning'
    ]
  },
  {
    id: 8,
    title: 'Data Analysis Fundamentals',
    category: 'Digital Skills',
    level: 'Intermediate',
    summary:
      'Explore spreadsheets, data organization and basic analysis.',
    description: [
      'This demonstration course introduces practical data analysis concepts.',
      'It covers data preparation, summaries and simple visualization.',
      'Interactive exercises are planned for future development.'
    ],
    duration: '5 weeks',
    instructor: 'Instructor to be assigned',
    status: 'Coming Soon',
    outcomes: [
      'Organize structured data',
      'Understand basic descriptive statistics',
      'Create simple data summaries'
    ],
    curriculum: [
      'Introduction to Data',
      'Spreadsheet Fundamentals',
      'Data Cleaning',
      'Descriptive Analysis',
      'Basic Visualization'
    ]
  }
];