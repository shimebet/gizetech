import { useAdminAccess } from '../src/admin/useAdminAccess';

import type {
  AdminAccessStatus,
} from '../src/admin/admin-access-context';

import type {
  AdminPermission,
  AdminRole,
} from '../src/admin/admin-access.types';

interface ProbeState {
  status: AdminAccessStatus;
  userId: string | null;
  canAccessAdmin: boolean;
  error: string | null;
  permissions: readonly AdminPermission[];
  roles: readonly AdminRole[];
  usersRead: boolean;
  newsRead: boolean;
  adminRole: boolean;
  editorRole: boolean;
  allPermissions: boolean;
  anyPermission: boolean;
  emptyAll: boolean;
  emptyAny: boolean;
  invalidPermission: boolean;
  invalidRole: boolean;
  invalidAny: boolean;
  immutable: boolean;
}

export function Probe() {
  const value = useAdminAccess();

  const snapshot: ProbeState = {
    status: value.status,
    userId: value.access?.userId ?? null,
    canAccessAdmin: value.canAccessAdmin,
    error: value.error,
    permissions: value.access?.permissions ?? [],
    roles: value.access?.roles ?? [],
    usersRead: value.hasPermission('users.read'),
    newsRead: value.hasPermission('news.read'),
    adminRole: value.hasRole('ADMIN'),
    editorRole: value.hasRole('EDITOR'),
    allPermissions: value.hasAllPermissions([
      'admin.access',
      'users.read',
    ]),
    anyPermission: value.hasAnyPermission([
      'users.read',
      'news.read',
    ]),
    emptyAll: value.hasAllPermissions([]),
    emptyAny: value.hasAnyPermission([]),
    invalidPermission: value.hasPermission(
      'unknown.permission' as AdminPermission,
    ),
    invalidRole: value.hasRole(
      'UNKNOWN_ROLE' as AdminRole,
    ),
    invalidAny: value.hasAnyPermission([
      'news.read',
      'unknown.permission' as AdminPermission,
    ]),
    immutable: Boolean(
      value.access &&
      Object.isFrozen(value.access) &&
      Object.isFrozen(value.access.roles) &&
      Object.isFrozen(value.access.permissions),
    ),
  };

  return (
    <>
      <pre id="provider-state">
        {JSON.stringify(snapshot)}
      </pre>

      <button
        id="provider-refresh"
        type="button"
        onClick={() => value.refresh()}
      >
        Refresh permissions
      </button>
    </>
  );
}
