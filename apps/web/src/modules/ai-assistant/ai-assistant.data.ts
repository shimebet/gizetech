import type {
  SuggestedPrompt
} from './ai-assistant.types';

export const suggestedPrompts: SuggestedPrompt[] = [
  {
    label: 'About Gize Tech',
    prompt: 'What is Gize Tech?'
  },
  {
    label: 'Explore training',
    prompt: 'Tell me about training courses.'
  },
  {
    label: 'Marketplace',
    prompt: 'What can I find in the marketplace?'
  },
  {
    label: 'Digital services',
    prompt: 'What digital services are available?'
  },
  {
    label: 'Promotions',
    prompt: 'How can I explore promotions?'
  },
  {
    label: 'News and sports',
    prompt: 'Where can I find news and sports?'
  }
];

export const welcomeMessage =
  'Welcome to the Gize Tech Assistant. Live AI answers are provided when available. ' +
  'When live AI is unavailable, clearly labeled predefined guidance can help you navigate Gize Tech. ' +
  'Do not share passwords or sensitive information.';

export function getDemoResponse(input: string): string {
  const question = input.trim().toLowerCase();

  if (!question) {
    return 'Please enter a question to continue.';
  }

  if (
    question.includes('hello') ||
    question.includes('hi ') ||
    question === 'hi' ||
    question.includes('good morning')
  ) {
    return (
      'Hello! Welcome to Gize Tech. ' +
      'You can ask about training, marketplace, ' +
      'digital services, promotions, news, or sports.'
    );
  }

  if (
    question.includes('training') ||
    question.includes('course') ||
    question.includes('learn')
  ) {
    return (
      'Explore the Training module at /training. ' +
      'You can browse demonstration courses and ' +
      'view course details. Enrollment is not yet enabled.'
    );
  }

  if (
    question.includes('marketplace') ||
    question.includes('product') ||
    question.includes('shopping')
  ) {
    return (
      'Visit /marketplace to browse sample product listings. ' +
      'You can search, filter, sort, and view product details. ' +
      'Purchases and payments are not enabled.'
    );
  }

  if (
    question.includes('digital service') ||
    question.includes('service')
  ) {
    return (
      'Visit /digital-services to explore the ' +
      'Digital Services module. The current frontend ' +
      'presents demonstration service information.'
    );
  }

  if (
    question.includes('promotion') ||
    question.includes('campaign') ||
    question.includes('offer')
  ) {
    return (
      'Visit /promotions to explore sample campaigns, ' +
      'availability indicators, and campaign details. ' +
      'No redeemable promotional offers are available.'
    );
  }

  if (
    question.includes('sport') ||
    question.includes('match') ||
    question.includes('football')
  ) {
    return (
      'Visit /sport to explore sports content, ' +
      'matches, standings, and articles in the ' +
      'Gize Tech Sport module.'
    );
  }

  if (
    question.includes('news') ||
    question.includes('article')
  ) {
    return (
      'Visit /news to explore the News module ' +
      'and browse available articles.'
    );
  }

  if (
    question.includes('entertainment') ||
    question.includes('movie') ||
    question.includes('music')
  ) {
    return (
      'Visit /entertainment to explore ' +
      'the Entertainment module.'
    );
  }

  if (
    question.includes('gize') ||
    question.includes('about')
  ) {
    return (
      'Gize Tech is being developed as a multi-service ' +
      'digital platform featuring News, Sport, Entertainment, ' +
      'Digital Services, Training, Promotions, an Online ' +
      'Marketplace, an AI Assistant, and About information. ' +
      'Several modules currently use demonstration data.'
    );
  }

  if (
    question.includes('help') ||
    question.includes('what can you do')
  ) {
    return (
      'I can provide predefined guidance about Gize Tech ' +
      'modules. Try asking about training, marketplace, ' +
      'digital services, promotions, news, sports, ' +
      'or entertainment.'
    );
  }

  return (
    'This demonstration assistant does not yet understand ' +
    'open-ended questions. Try asking about Gize Tech, ' +
    'training, marketplace, digital services, promotions, ' +
    'news, sports, or entertainment. ' +
    'AI-generated answers will require a future ' +
    'secure backend integration.'
  );
}