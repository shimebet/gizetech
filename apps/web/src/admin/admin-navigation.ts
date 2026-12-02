import type {
  AdminPermission,
} from './admin-access.types';

interface AdminNavigationItem {
  readonly title: string;
  readonly path: string;
  readonly permission: AdminPermission;
  readonly group: 'content' | 'system';
}

export const ADMIN_NAVIGATION = [
  {
    title: 'Dashboard',
    path: '',
    permission: 'dashboard.read',
    group: 'system',
  },
  {
    title: 'News',
    path: 'news',
    permission: 'news.read',
    group: 'content',
  },
  {
    title: 'Sport',
    path: 'sport',
    permission: 'sport.read',
    group: 'content',
  },
  {
    title: 'Entertainment',
    path: 'entertainment',
    permission: 'entertainment.read',
    group: 'content',
  },
  {
    title: 'Digital Services',
    path: 'digital-services',
    permission: 'digital_services.read',
    group: 'content',
  },
  {
    title: 'Training',
    path: 'training',
    permission: 'training.read',
    group: 'content',
  },
  {
    title: 'Promotion',
    path: 'promotions',
    permission: 'promotion.read',
    group: 'content',
  },
  {
    title: 'Marketplace',
    path: 'marketplace',
    permission: 'marketplace.read',
    group: 'content',
  },
  {
    title: 'AI Assistant',
    path: 'ai-assistant',
    permission: 'ai_assistant.read',
    group: 'content',
  },
  {
    title: 'About',
    path: 'about',
    permission: 'about.read',
    group: 'content',
  },
  {
    title: 'Media Library',
    path: 'media',
    permission: 'media.read',
    group: 'system',
  },
  {
    title: 'Users',
    path: 'users',
    permission: 'users.read',
    group: 'system',
  },
  {
    title: 'Roles and Permissions',
    path: 'roles',
    permission: 'roles.read',
    group: 'system',
  },
  {
    title: 'Audit Logs',
    path: 'audit',
    permission: 'audit.read',
    group: 'system',
  },
  {
    title: 'Settings',
    path: 'settings',
    permission: 'settings.read',
    group: 'system',
  },
] as const satisfies readonly AdminNavigationItem[];

export function adminPath(path: string): string {
  return path ? `/admin/${path}` : '/admin';
}