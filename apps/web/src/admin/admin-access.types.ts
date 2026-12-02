export const ADMIN_ROLES = Object.freeze([
  'SUPER_ADMIN',
  'ADMIN',
  'CONTENT_MANAGER',
  'EDITOR',
  'MODERATOR',
  'USER',
] as const);

export type AdminRole =
  (typeof ADMIN_ROLES)[number];

const CONTENT_MODULES = Object.freeze([
  'news',
  'sport',
  'entertainment',
  'digital_services',
  'training',
  'promotion',
  'marketplace',
] as const);

const CONTENT_ACTIONS = Object.freeze([
  'read',
  'create',
  'update',
  'delete',
  'review',
  'publish',
  'archive',
] as const);

export type ContentPermission =
  `${(typeof CONTENT_MODULES)[number]}.${(typeof CONTENT_ACTIONS)[number]}`;

export const SYSTEM_PERMISSIONS = Object.freeze([
  'admin.access',
  'dashboard.read',
  'modules.read',
  'modules.update',
  'media.read',
  'media.create',
  'media.update',
  'media.delete',
  'users.read',
  'users.create',
  'users.update',
  'users.status.update',
  'roles.read',
  'roles.manage',
  'roles.assign',
  'permissions.read',
  'permissions.manage',
  'audit.read',
  'settings.read',
  'settings.update',
  'ai_assistant.read',
  'ai_assistant.update',
  'ai_assistant.usage.read',
  'ai_assistant.knowledge.manage',
  'about.read',
  'about.update',
  'about.publish',
  'marketplace.orders.read',
  'marketplace.orders.manage',
  'marketplace.vendors.read',
  'marketplace.vendors.manage',
  'training.enrollments.read',
  'training.enrollments.manage',
] as const);

export type SystemPermission =
  (typeof SYSTEM_PERMISSIONS)[number];

export type AdminPermission =
  ContentPermission | SystemPermission;

export const ADMIN_PERMISSIONS:
  readonly AdminPermission[] = Object.freeze([
    ...SYSTEM_PERMISSIONS,
    ...CONTENT_MODULES.flatMap((module) =>
      CONTENT_ACTIONS.map(
        (action): ContentPermission =>
          `${module}.${action}`,
      ),
    ),
  ]);

const knownRoles: ReadonlySet<string> =
  new Set(ADMIN_ROLES);

const knownPermissions: ReadonlySet<string> =
  new Set(ADMIN_PERMISSIONS);

export interface AdminAccess {
  readonly userId: string;
  readonly roles: readonly AdminRole[];
  readonly permissions: readonly AdminPermission[];
}

export function isAdminRole(
  value: unknown,
): value is AdminRole {
  return (
    typeof value === 'string' &&
    knownRoles.has(value)
  );
}

export function isAdminPermission(
  value: unknown,
): value is AdminPermission {
  return (
    typeof value === 'string' &&
    knownPermissions.has(value)
  );
}