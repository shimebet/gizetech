import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';

import type { ReactNode } from 'react';

import { useAuth } from '../auth/useAuth';



import {
  ApiRequestError,
} from '../auth/authenticated-api';

import {
  createAdminAccessApi,
} from './admin-access.api';

import {
  isAdminPermission,
  isAdminRole,
} from './admin-access.types';

import type {
  AdminAccess,
  AdminPermission,
  AdminRole,
} from './admin-access.types';

import {
  AdminAccessContext,
} from './admin-access-context';

import type {
  AdminAccessContextValue,
  AdminAccessStatus,
} from './admin-access-context';

interface AccessSnapshot {
  readonly requestIdentity: object;
  readonly status: AdminAccessStatus;
  readonly access: AdminAccess | null;
  readonly error: string | null;
}

function validPermissions(
  permissions: readonly AdminPermission[],
): boolean {
  if (
    !Array.isArray(permissions) ||
    permissions.length === 0
  ) {
    return false;
  }

  for (const permission of permissions) {
    if (!isAdminPermission(permission)) {
      return false;
    }
  }

  return true;
}

export function AdminAccessProvider({
  children,
}: {
  children: ReactNode;
}) {
  const {
    user,
    busy,
    getAccessToken,
    invalidateSession,
  } = useAuth();

  const [revision, setRevision] = useState(0);

  const [snapshot, setSnapshot] =
    useState<AccessSnapshot | null>(null);

  const getAdminAccess = useMemo(
    () =>
      createAdminAccessApi(
        getAccessToken,
        invalidateSession,
      ),
    [getAccessToken, invalidateSession],
  );

  const refresh = useCallback(() => {
    setRevision((current) => current + 1);
  }, []);

  const requestIdentity = useMemo(
    () => ({
      user,
      busy,
      revision,
      getAdminAccess,
    }),
    [user, busy, revision, getAdminAccess],
  );

  useEffect(() => {
    const {
      user: owner,
      busy,
      getAdminAccess,
    } = requestIdentity;

    if (busy || !owner || owner.status !== 'ACTIVE') {
      return;
    }

    const controller = new AbortController();

    let active = true;

    async function loadAccess() {
      if (!owner) {
        return;
      }

      try {
        const access = await getAdminAccess(
          owner.id,
          controller.signal,
        );

        if (!active || controller.signal.aborted) {
          return;
        }

        setSnapshot({
          requestIdentity,
          status: 'authorized',
          access,
          error: null,
        });
      } catch (reason) {
        if (!active || controller.signal.aborted) {
          return;
        }

        const denied =
          reason instanceof ApiRequestError &&
          (
            reason.status === 401 ||
            reason.status === 403
          );

        setSnapshot({
          requestIdentity,
          status: denied ? 'denied' : 'error',
          access: null,
          error: denied
            ? 'Administration access denied.'
            : 'Unable to verify administrator access.',
        });
      }
    }

    void loadAccess();

    return () => {
      active = false;
      controller.abort();
    };
  }, [requestIdentity]);

  const currentSnapshot =
    !busy &&
    user?.status === 'ACTIVE' &&
    snapshot &&
    snapshot.requestIdentity === requestIdentity
      ? snapshot
      : null;

  const status: AdminAccessStatus =
    busy
      ? 'loading'
      : !user
        ? 'unauthenticated'
        : user.status !== 'ACTIVE'
          ? 'denied'
          : currentSnapshot?.status ?? 'loading';

  const access =
    status === 'authorized'
      ? currentSnapshot?.access ?? null
      : null;

  const error =
    status === 'denied' || status === 'error'
      ? currentSnapshot?.error ??
        'Administration access denied.'
      : null;

  const grantedPermissions = useMemo(
    () => new Set(access?.permissions ?? []),
    [access],
  );

  const grantedRoles = useMemo(
    () => new Set(access?.roles ?? []),
    [access],
  );

  const canAccessAdmin =
    status === 'authorized' &&
    grantedPermissions.has('admin.access');

  const hasPermission = useCallback(
    (permission: AdminPermission): boolean =>
      canAccessAdmin &&
      isAdminPermission(permission) &&
      grantedPermissions.has(permission),
    [canAccessAdmin, grantedPermissions],
  );

  const hasAllPermissions = useCallback(
    (
      permissions: readonly AdminPermission[],
    ): boolean =>
      canAccessAdmin &&
      validPermissions(permissions) &&
      permissions.every(
        (permission) =>
          grantedPermissions.has(permission),
      ),
    [canAccessAdmin, grantedPermissions],
  );

  const hasAnyPermission = useCallback(
    (
      permissions: readonly AdminPermission[],
    ): boolean =>
      canAccessAdmin &&
      validPermissions(permissions) &&
      permissions.some(
        (permission) =>
          grantedPermissions.has(permission),
      ),
    [canAccessAdmin, grantedPermissions],
  );

  const hasRole = useCallback(
    (role: AdminRole): boolean =>
      canAccessAdmin &&
      isAdminRole(role) &&
      grantedRoles.has(role),
    [canAccessAdmin, grantedRoles],
  );

  const value = useMemo<AdminAccessContextValue>(
    () => ({
      status,
      access,
      error,
      canAccessAdmin,
      hasPermission,
      hasAllPermissions,
      hasAnyPermission,
      hasRole,
      refresh,
    }),
    [
      status,
      access,
      error,
      canAccessAdmin,
      hasPermission,
      hasAllPermissions,
      hasAnyPermission,
      hasRole,
      refresh,
    ],
  );

  return (
    <AdminAccessContext.Provider value={value}>
      {children}
    </AdminAccessContext.Provider>
  );
}