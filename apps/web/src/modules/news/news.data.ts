import type { Article } from './news.types';
export const articles: Article[] = [
  {
    id: 1,
    title: 'Digital Innovation and the Future of Technology',
    category: 'Technology',
    summary: 'Exploring how digital innovation is transforming services and businesses.',
    content: 'Digital innovation continues to reshape the way people communicate, learn and access services. Organizations are exploring new digital platforms to improve efficiency and customer experiences.',
    date: '2026-11-20'
  },
  {
    id: 2,
    title: 'New Opportunities in Digital Education',
    category: 'Education',
    summary: 'Online learning platforms are expanding access to skills development.',
    content: 'Digital education offers flexible ways to learn new skills. Online courses, interactive learning tools and remote training programs can help people build professional capabilities.',
    date: '2026-11-19'
  },
  {
    id: 3,
    title: 'The Growing Role of Artificial Intelligence',
    category: 'Technology',
    summary: 'AI-powered applications are becoming part of everyday digital services.',
    content: 'Artificial intelligence can support content discovery, customer service and business operations. Responsible implementation requires attention to accuracy, privacy and user trust.',
    date: '2026-11-18'
  },
  {
    id: 4,
    title: 'Small Businesses Embrace Online Marketplaces',
    category: 'Business',
    summary: 'Digital commerce creates new ways for sellers to reach customers.',
    content: 'Online marketplaces can connect buyers and sellers through convenient digital experiences. Clear product information, secure transactions and customer support are important foundations.',
    date: '2026-11-17'
  },
  {
    id: 5,
    title: 'Entertainment in the Digital Age',
    category: 'Entertainment',
    summary: 'Streaming and digital media continue to influence entertainment experiences.',
    content: 'Digital platforms make it easier to discover music, video and creative content. Content creators are exploring new ways to engage audiences across devices.',
    date: '2026-11-16'
  },
  {
    id: 6,
    title: 'Technology and Community Development',
    category: 'Community',
    summary: 'Digital tools can help communities connect and access useful information.',
    content: 'Technology can support community engagement, access to information and local initiatives. Inclusive design helps digital services reach a wider audience.',
    date: '2026-11-15'
  }
];

export const categories = [
  'All', 'Technology', 'Business',
  'Education', 'Entertainment', 'Community'
];
export function getArticleById(id: string | number) {
  return articles.find((article) => String(article.id) === String(id));
}

export function filterArticles(
  search: string,
  category: string
): Article[] {
  const query = search.trim().toLowerCase();

  return articles.filter((article) => {
    const matchesCategory =
      category === 'All' || article.category === category;

    const matchesSearch =
      !query ||
      article.title.toLowerCase().includes(query) ||
      article.summary.toLowerCase().includes(query);

    return matchesCategory && matchesSearch;
  });
}