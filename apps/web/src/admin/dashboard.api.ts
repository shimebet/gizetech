import {
  ApiRequestError,
  createAuthenticatedApi,
} from '../auth/authenticated-api';

import type {
  AccessTokenProvider,
  SessionInvalidator,
} from '../auth/authenticated-api';

import {
  isAdminPermission,
} from './admin-access.types';

import type {
  AdminAccess,
  AdminPermission,
} from './admin-access.types';

import type {
  DashboardOverview,
} from './dashboard.types';

import {
  validateDashboardOverview,
} from './dashboard.validation';

const DASHBOARD_ENDPOINT = '/api/v1/admin/dashboard';

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function authenticationRequired(): never {
  throw new ApiRequestError(
    'Authentication required.',
    401,
  );
}

function accessDenied(): never {
  throw new ApiRequestError(
    'Dashboard access denied.',
    403,
  );
}

function getPermissionSnapshot(
  expectedUserId: string,
  access: AdminAccess,
): readonly AdminPermission[] {
  if (
    typeof expectedUserId !== 'string' ||
    !UUID_PATTERN.test(expectedUserId)
  ) {
    return authenticationRequired();
  }

  if (
    !access ||
    access.userId !== expectedUserId ||
    !Array.isArray(access.permissions)
  ) {
    return accessDenied();
  }

  const permissions = new Set<AdminPermission>();

  for (const permission of access.permissions) {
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

  return Object.freeze([...permissions]);
}

export function createDashboardApi(
  getAccessToken: AccessTokenProvider,
  invalidateSession?: SessionInvalidator,
) {
  const request = createAuthenticatedApi(
    getAccessToken,
    invalidateSession,
  );

  return async function getDashboardOverview(
    expectedUserId: string,
    access: AdminAccess,
    signal?: AbortSignal,
  ): Promise<DashboardOverview> {
    signal?.throwIfAborted();

    const permissions = getPermissionSnapshot(
      expectedUserId,
      access,
    );

    const response = await request<unknown>(
      DASHBOARD_ENDPOINT,
      {
        method: 'GET',
        signal,
        headers: {
          Accept: 'application/json',
        },
      },
    );

    signal?.throwIfAborted();

    const overview = validateDashboardOverview(
      response,
      permissions,
    );

    signal?.throwIfAborted();

    return overview;
  };
}