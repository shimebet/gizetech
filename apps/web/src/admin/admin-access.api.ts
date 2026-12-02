import {
  ApiRequestError,
  createAuthenticatedApi,
} from '../auth/authenticated-api';

import type {
  AccessTokenProvider,
  SessionInvalidator,
} from '../auth/authenticated-api';

import {
  isAdminRole,
  isAdminPermission,
} from './admin-access.types';

import type {
  AdminAccess,
  AdminRole,
  AdminPermission,
} from './admin-access.types';

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function invalidResponse(): ApiRequestError {
  return new ApiRequestError(
    'Invalid administrator authorization response.',
    0,
  );
}

function accessDenied(): ApiRequestError {
  return new ApiRequestError(
    'Administration access denied.',
    403,
  );
}

export function validateAdminAccess(
  value: unknown,
  expectedUserId: string,
): AdminAccess {
  if (
    typeof expectedUserId !== 'string' ||
    !UUID_PATTERN.test(expectedUserId)
  ) {
    throw new ApiRequestError(
      'Authentication required.',
      401,
    );
  }

  if (
    typeof value !== 'object' ||
    value === null ||
    Array.isArray(value)
  ) {
    throw invalidResponse();
  }

  const data = value as Record<string, unknown>;

  if (data.userId !== expectedUserId) {
    throw accessDenied();
  }

  if (
    !Array.isArray(data.roles) ||
    !Array.isArray(data.permissions)
  ) {
    throw invalidResponse();
  }

  const roles = new Set<AdminRole>();

  for (const role of data.roles) {
    if (
      !isAdminRole(role) ||
      roles.has(role)
    ) {
      throw invalidResponse();
    }

    roles.add(role);
  }

  const permissions = new Set<AdminPermission>();

  for (const permission of data.permissions) {
    if (
      !isAdminPermission(permission) ||
      permissions.has(permission)
    ) {
      throw invalidResponse();
    }

    permissions.add(permission);
  }

  if (
    roles.size === 0 ||
    [...roles].every((role) => role === 'USER') ||
    !permissions.has('admin.access')
  ) {
    throw accessDenied();
  }

  return Object.freeze({
    userId: expectedUserId,
    roles: Object.freeze([...roles].sort()),
    permissions: Object.freeze(
      [...permissions].sort(),
    ),
  });
}

export function createAdminAccessApi(
  getAccessToken: AccessTokenProvider,
  invalidateSession?: SessionInvalidator,
) {
  const request = createAuthenticatedApi(
    getAccessToken,
    invalidateSession,
  );

  return async function getAdminAccess(
    expectedUserId: string,
    signal?: AbortSignal,
  ): Promise<AdminAccess> {
    if (
      typeof expectedUserId !== 'string' ||
      !UUID_PATTERN.test(expectedUserId)
    ) {
      throw new ApiRequestError(
        'Authentication required.',
        401,
      );
    }

    signal?.throwIfAborted();

    const response = await request<unknown>(
      '/api/v1/admin/access',
      {
        method: 'GET',
        signal,
      },
    );

    signal?.throwIfAborted();

    return validateAdminAccess(
      response,
      expectedUserId,
    );
  };
}