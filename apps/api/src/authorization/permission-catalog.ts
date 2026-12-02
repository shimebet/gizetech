export const ROLE = Object.freeze({
  SUPER_ADMIN: 'SUPER_ADMIN',
  ADMIN: 'ADMIN',
  CONTENT_MANAGER: 'CONTENT_MANAGER',
  EDITOR: 'EDITOR',
  MODERATOR: 'MODERATOR',
  USER: 'USER',
} as const);

export type RoleName =
  (typeof ROLE)[keyof typeof ROLE];

export const PUBLIC_MODULES = Object.freeze([
  'news',
  'sport',
  'entertainment',
  'digital_services',
  'training',
  'promotion',
  'marketplace',
  'ai_assistant',
  'about',
] as const);

export const CONTENT_MODULES = Object.freeze([
  'news',
  'sport',
  'entertainment',
  'digital_services',
  'training',
  'promotion',
  'marketplace',
] as const);

export type PublicModule =
  (typeof PUBLIC_MODULES)[number];

export type ContentModule =
  (typeof CONTENT_MODULES)[number];

const CONTENT_ACTIONS = Object.freeze([
  'read',
  'create',
  'update',
  'delete',
  'review',
  'publish',
  'archive',
] as const);

type ContentAction =
  (typeof CONTENT_ACTIONS)[number];

export type ContentPermission =
  `${ContentModule}.${ContentAction}`;

export const SYSTEM_PERMISSION = Object.freeze({
  ADMIN_ACCESS: 'admin.access',
  DASHBOARD_READ: 'dashboard.read',

  MODULES_READ: 'modules.read',
  MODULES_UPDATE: 'modules.update',

  MEDIA_READ: 'media.read',
  MEDIA_CREATE: 'media.create',
  MEDIA_UPDATE: 'media.update',
  MEDIA_DELETE: 'media.delete',

  USERS_READ: 'users.read',
  USERS_CREATE: 'users.create',
  USERS_UPDATE: 'users.update',
  USERS_STATUS_UPDATE: 'users.status.update',

  ROLES_READ: 'roles.read',
  ROLES_MANAGE: 'roles.manage',
  ROLES_ASSIGN: 'roles.assign',

  PERMISSIONS_READ: 'permissions.read',
  PERMISSIONS_MANAGE: 'permissions.manage',

  AUDIT_READ: 'audit.read',

  SETTINGS_READ: 'settings.read',
  SETTINGS_UPDATE: 'settings.update',

  AI_READ: 'ai_assistant.read',
  AI_UPDATE: 'ai_assistant.update',
  AI_USAGE_READ: 'ai_assistant.usage.read',
  AI_KNOWLEDGE_MANAGE: 'ai_assistant.knowledge.manage',

  ABOUT_READ: 'about.read',
  ABOUT_UPDATE: 'about.update',
  ABOUT_PUBLISH: 'about.publish',

  MARKETPLACE_ORDERS_READ: 'marketplace.orders.read',
  MARKETPLACE_ORDERS_MANAGE: 'marketplace.orders.manage',
  MARKETPLACE_VENDORS_READ: 'marketplace.vendors.read',
  MARKETPLACE_VENDORS_MANAGE: 'marketplace.vendors.manage',

  TRAINING_ENROLLMENTS_READ: 'training.enrollments.read',
  TRAINING_ENROLLMENTS_MANAGE: 'training.enrollments.manage',
} as const);

export type SystemPermission =
  (typeof SYSTEM_PERMISSION)[keyof typeof SYSTEM_PERMISSION];

export type PermissionCode =
  ContentPermission | SystemPermission;

export interface PermissionDefinition {
  readonly code: PermissionCode;
  readonly description: string;
}

export interface RoleDefinition {
  readonly name: RoleName;
  readonly description: string;
  readonly permissions: readonly PermissionCode[];
}

function contentPermissions(
  actions: readonly ContentAction[],
): ContentPermission[] {
  return CONTENT_MODULES.flatMap((module) =>
    actions.map(
      (action): ContentPermission =>
        `${module}.${action}`,
    ),
  );
}

function describePermission(
  code: PermissionCode,
): string {
  return code
    .replaceAll('_', ' ')
    .replaceAll('.', ' ');
}

const allCodes: PermissionCode[] = [
  ...Object.values(SYSTEM_PERMISSION),
  ...contentPermissions(CONTENT_ACTIONS),
];

export const PERMISSION_CATALOG:
  readonly PermissionDefinition[] =
  Object.freeze(
    allCodes.map((code) =>
      Object.freeze({
        code,
        description: describePermission(code),
      }),
    ),
  );

const P = SYSTEM_PERMISSION;

const adminBase: PermissionCode[] = [
  P.ADMIN_ACCESS,
  P.DASHBOARD_READ,
];

const mediaEditor: PermissionCode[] = [
  P.MEDIA_READ,
  P.MEDIA_CREATE,
  P.MEDIA_UPDATE,
];

const securityRestricted =
  new Set<PermissionCode>([
    P.ROLES_MANAGE,
    P.ROLES_ASSIGN,
    P.PERMISSIONS_MANAGE,
    P.USERS_CREATE,
    P.USERS_UPDATE,
    P.USERS_STATUS_UPDATE,
    P.SETTINGS_UPDATE,
    P.AI_KNOWLEDGE_MANAGE,
  ]);

const adminPermissions: readonly PermissionCode[] =
  Object.freeze([
    'about.publish',
    'about.read',
    'about.update',
    'admin.access',
    'ai_assistant.read',
    'ai_assistant.update',
    'ai_assistant.usage.read',
    'audit.read',
    'dashboard.read',
    'digital_services.archive',
    'digital_services.create',
    'digital_services.delete',
    'digital_services.publish',
    'digital_services.read',
    'digital_services.review',
    'digital_services.update',
    'entertainment.archive',
    'entertainment.create',
    'entertainment.delete',
    'entertainment.publish',
    'entertainment.read',
    'entertainment.review',
    'entertainment.update',
    'marketplace.archive',
    'marketplace.create',
    'marketplace.delete',
    'marketplace.orders.manage',
    'marketplace.orders.read',
    'marketplace.publish',
    'marketplace.read',
    'marketplace.review',
    'marketplace.update',
    'marketplace.vendors.manage',
    'marketplace.vendors.read',
    'media.create',
    'media.delete',
    'media.read',
    'media.update',
    'modules.read',
    'modules.update',
    'news.archive',
    'news.create',
    'news.delete',
    'news.publish',
    'news.read',
    'news.review',
    'news.update',
    'permissions.read',
    'promotion.archive',
    'promotion.create',
    'promotion.delete',
    'promotion.publish',
    'promotion.read',
    'promotion.review',
    'promotion.update',
    'roles.read',
    'settings.read',
    'sport.archive',
    'sport.create',
    'sport.delete',
    'sport.publish',
    'sport.read',
    'sport.review',
    'sport.update',
    'training.archive',
    'training.create',
    'training.delete',
    'training.enrollments.manage',
    'training.enrollments.read',
    'training.publish',
    'training.read',
    'training.review',
    'training.update',
    'users.read',
  ]);

function defineRole(
  name: RoleName,
  description: string,
  permissions: readonly PermissionCode[],
): RoleDefinition {
  return Object.freeze({
    name,
    description,
    permissions: Object.freeze(
      [...new Set(permissions)],
    ),
  });
}

export const ROLE_CATALOG:
  readonly RoleDefinition[] =
  Object.freeze([
    defineRole(
      ROLE.SUPER_ADMIN,
      'Full explicitly defined platform administration',
      allCodes,
    ),

    defineRole(
      ROLE.ADMIN,
      'Operational administration without security management',
      adminPermissions,
    ),

    defineRole(
      ROLE.CONTENT_MANAGER,
      'Manage and publish public content',
      [
        ...adminBase,
        ...mediaEditor,
        ...contentPermissions([
          'read',
          'create',
          'update',
          'review',
          'publish',
          'archive',
        ]),
        P.MODULES_READ,
        P.ABOUT_READ,
        P.ABOUT_UPDATE,
        P.ABOUT_PUBLISH,
      ],
    ),

    defineRole(
      ROLE.EDITOR,
      'Create and edit public content',
      [
        ...adminBase,
        ...mediaEditor,
        ...contentPermissions([
          'read',
          'create',
          'update',
        ]),
        P.ABOUT_READ,
        P.ABOUT_UPDATE,
      ],
    ),

    defineRole(
      ROLE.MODERATOR,
      'Review public content',
      [
        ...adminBase,
        P.MEDIA_READ,
        ...contentPermissions([
          'read',
          'review',
        ]),
      ],
    ),

    defineRole(
      ROLE.USER,
      'Public application access without admin privileges',
      [],
    ),
  ]);

export function isPermissionCode(
  value: unknown,
): value is PermissionCode {
  return (
    typeof value === 'string' &&
    PERMISSION_CATALOG.some(
      (permission) => permission.code === value,
    )
  );
}

export function validatePermissionCatalog(): void {
  const codes = PERMISSION_CATALOG.map(
    (permission) => permission.code,
  );

  const knownCodes = new Set(codes);

  if (knownCodes.size !== codes.length) {
    throw new Error(
      'Duplicate permission code detected.',
    );
  }

  for (const permission of PERMISSION_CATALOG) {
    if (
      permission.code.length > 150 ||
      !/^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)+$/
        .test(permission.code)
    ) {
      throw new Error(
        `Invalid permission code: ${permission.code}`,
      );
    }

    if (
      !permission.description ||
      permission.description.length > 255
    ) {
      throw new Error(
        'Invalid permission description.',
      );
    }
  }

  const roleNames = new Set(
    ROLE_CATALOG.map((role) => role.name),
  );

  if (
    roleNames.size !== ROLE_CATALOG.length ||
    roleNames.size !== Object.keys(ROLE).length
  ) {
    throw new Error(
      'Invalid role inventory.',
    );
  }

  for (const role of ROLE_CATALOG) {
    if (
      role.name.length > 100 ||
      role.description.length > 255
    ) {
      throw new Error(
        'Invalid role definition.',
      );
    }

    if (
      new Set(role.permissions).size !==
      role.permissions.length
    ) {
      throw new Error(
        `Duplicate role permission: ${role.name}`,
      );
    }

    for (const permission of role.permissions) {
      if (!knownCodes.has(permission)) {
        throw new Error(
          `Unknown role permission: ${permission}`,
        );
      }
    }

    if (
      role.name !== ROLE.SUPER_ADMIN &&
      role.permissions.some(
        (permission) =>
          securityRestricted.has(permission),
      )
    ) {
      throw new Error(
        `Restricted privilege: ${role.name}`,
      );
    }

    if (
      role.name !== ROLE.USER &&
      !role.permissions.includes(P.ADMIN_ACCESS)
    ) {
      throw new Error(
        `Missing admin access: ${role.name}`,
      );
    }
  }

  const superAdmin = ROLE_CATALOG.find(
    (role) => role.name === ROLE.SUPER_ADMIN,
  );

  const publicUser = ROLE_CATALOG.find(
    (role) => role.name === ROLE.USER,
  );

  if (
    !superAdmin ||
    superAdmin.permissions.length !== codes.length
  ) {
    throw new Error(
      'Incomplete Super Admin permission mapping.',
    );
  }

  if (
    !publicUser ||
    publicUser.permissions.length !== 0
  ) {
    throw new Error(
      'Public user must not have admin permissions.',
    );
  }
}