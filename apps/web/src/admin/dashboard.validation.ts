import {
  ApiRequestError,
} from '../auth/authenticated-api';

import {
  isAdminPermission,
} from './admin-access.types';

import type {
  AdminPermission,
} from './admin-access.types';

import type {
  DashboardOverview,
  DashboardAuthorizationStatistics,
} from './dashboard.types';

function invalidResponse(): never {
  throw new ApiRequestError(
    'Invalid dashboard statistics response.',
    0,
  );
}

function accessDenied(): never {
  throw new ApiRequestError(
    'Dashboard access denied.',
    403,
  );
}

function record(
  value: unknown,
): Record<string, unknown> {
  if (
    typeof value !== 'object' ||
    value === null ||
    Array.isArray(value)
  ) {
    return invalidResponse();
  }

  const prototype = Object.getPrototypeOf(value);

  if (
    prototype !== Object.prototype &&
    prototype !== null
  ) {
    return invalidResponse();
  }

  return value as Record<string, unknown>;
}

function hasOwn(
  value: Record<string, unknown>,
  key: string,
): boolean {
  return Object.prototype.hasOwnProperty.call(
    value,
    key,
  );
}

function allowedKeys(
  value: Record<string, unknown>,
  keys: readonly string[],
): void {
  if (
    Object.keys(value).some(
      (key) => !keys.includes(key),
    )
  ) {
    invalidResponse();
  }
}

function count(value: unknown): number {
  if (
    typeof value !== 'number' ||
    !Number.isSafeInteger(value) ||
    value < 0
  ) {
    return invalidResponse();
  }

  return value;
}

function timestamp(value: unknown): string {
  if (
    typeof value !== 'string' ||
    !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(
      value,
    )
  ) {
    return invalidResponse();
  }

  const parsed = new Date(value);

  if (
    !Number.isFinite(parsed.getTime()) ||
    parsed.toISOString() !== value
  ) {
    return invalidResponse();
  }

  return value;
}

function validateUsers(value: unknown) {
  const data = record(value);

  allowedKeys(data, [
    'total',
    'active',
    'inactive',
    'suspended',
  ]);

  const result = {
    total: count(data.total),
    active: count(data.active),
    inactive: count(data.inactive),
    suspended: count(data.suspended),
  };

  const sum =
    result.active +
    result.inactive +
    result.suspended;

  if (
    !Number.isSafeInteger(sum) ||
    sum !== result.total
  ) {
    return invalidResponse();
  }

  return Object.freeze(result);
}

function validateAdministrators(value: unknown) {
  const data = record(value);

  allowedKeys(data, ['activeAdministrators']);

  return Object.freeze({
    activeAdministrators: count(
      data.activeAdministrators,
    ),
  });
}

function validateAuthorization(
  value: unknown,
  permissions: ReadonlySet<AdminPermission>,
): DashboardAuthorizationStatistics {
  const data = record(value);

  allowedKeys(data, [
    'roles',
    'permissions',
  ]);

  const result: {
    roles?: number;
    permissions?: number;
  } = {};

  if (hasOwn(data, 'roles')) {
    if (!permissions.has('roles.read')) {
      return accessDenied();
    }

    result.roles = count(data.roles);
  }

  if (hasOwn(data, 'permissions')) {
    if (!permissions.has('permissions.read')) {
      return accessDenied();
    }

    result.permissions = count(
      data.permissions,
    );
  }

  if (Object.keys(result).length === 0) {
    return invalidResponse();
  }

  return Object.freeze(result);
}

function validateNews(value: unknown) {
  const data = record(value);

  allowedKeys(data, [
    'total',
    'draft',
    'review',
    'published',
    'archived',
    'categories',
  ]);

  const result = {
    total: count(data.total),
    draft: count(data.draft),
    review: count(data.review),
    published: count(data.published),
    archived: count(data.archived),
    categories: count(data.categories),
  };

  const sum =
    result.draft +
    result.review +
    result.published +
    result.archived;

  if (
    !Number.isSafeInteger(sum) ||
    sum !== result.total
  ) {
    return invalidResponse();
  }

  return Object.freeze(result);
}

function validateAudit(value: unknown) {
  const data = record(value);

  allowedKeys(data, [
    'total',
    'last24Hours',
    'last7Days',
  ]);

  const result = {
    total: count(data.total),
    last24Hours: count(data.last24Hours),
    last7Days: count(data.last7Days),
  };

  if (
    result.last24Hours > result.last7Days ||
    result.last7Days > result.total
  ) {
    return invalidResponse();
  }

  return Object.freeze(result);
}

export function validateDashboardOverview(
  value: unknown,
  grantedPermissions: readonly AdminPermission[],
): DashboardOverview {
  if (!Array.isArray(grantedPermissions)) {
    return accessDenied();
  }

  const permissions = new Set<AdminPermission>();

  for (const permission of grantedPermissions) {
    if (
      !isAdminPermission(permission) ||
      permissions.has(permission)
    ) {
      return accessDenied();
    }

    permissions.add(permission);
  }

  if (
    !permissions.has('admin.access') ||
    !permissions.has('dashboard.read')
  ) {
    return accessDenied();
  }

  const data = record(value);

  allowedKeys(data, [
    'generatedAt',
    'users',
    'administrators',
    'authorization',
    'news',
    'audit',
  ]);

  const result: {
    generatedAt: string;
    users?: DashboardOverview['users'];
    administrators?: DashboardOverview['administrators'];
    authorization?: DashboardOverview['authorization'];
    news?: DashboardOverview['news'];
    audit?: DashboardOverview['audit'];
  } = {
    generatedAt: timestamp(data.generatedAt),
  };

  if (hasOwn(data, 'users')) {
    if (!permissions.has('users.read')) {
      return accessDenied();
    }

    result.users = validateUsers(data.users);
  }

  if (hasOwn(data, 'administrators')) {
    if (
      !permissions.has('users.read') ||
      !permissions.has('roles.read')
    ) {
      return accessDenied();
    }

    result.administrators =
      validateAdministrators(
        data.administrators,
      );
  }

  if (hasOwn(data, 'authorization')) {
    if (
      !permissions.has('roles.read') &&
      !permissions.has('permissions.read')
    ) {
      return accessDenied();
    }

    result.authorization =
      validateAuthorization(
        data.authorization,
        permissions,
      );
  }

  if (hasOwn(data, 'news')) {
    if (!permissions.has('news.read')) {
      return accessDenied();
    }

    result.news = validateNews(data.news);
  }

  if (hasOwn(data, 'audit')) {
    if (!permissions.has('audit.read')) {
      return accessDenied();
    }

    result.audit = validateAudit(data.audit);
  }

  if (
    result.users &&
    result.administrators &&
    result.administrators.activeAdministrators >
      result.users.active
  ) {
    return invalidResponse();
  }

  return Object.freeze(result);
}