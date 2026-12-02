import type { ReactNode } from 'react';

import { MemoryRouter } from 'react-router-dom';

import { Context } from '../src/auth/auth-context';

import {
  AdminAccessContext,
} from '../src/admin/admin-access-context';

import type {
  AdminAccessContextValue,
} from '../src/admin/admin-access-context';

import type {
  AdminPermission,
} from '../src/admin/admin-access.types';

import { AdminDashboardPage } from '../src/admin/AdminDashboardPage';

type AuthValue = NonNullable<
  React.ContextType<typeof Context>
>;

export interface DashboardProbeProps {
  readonly permissions: readonly AdminPermission[];
  readonly status?: AdminAccessContextValue['status'];
  readonly children?: ReactNode;
  readonly user?: AuthValue['user'];
  readonly busy?: boolean;
  readonly accessUserId?: string;
  readonly refreshAccess?: () => void;
  readonly getAccessToken?: AuthValue['getAccessToken'];
}

const defaultUser = {
  id: '11111111-1111-4111-8111-111111111111',
  username: 'dashboard_test',
  email: 'dashboard@example.test',
  status: 'ACTIVE',
};

export function DashboardPageTestProbe({
  permissions,
  status = 'authorized',
  children,
  user = defaultUser,
  busy = false,
  accessUserId,
  refreshAccess = () => {},
  getAccessToken = async () => 'dashboard-test-token',
}: DashboardProbeProps) {
  const canAccessAdmin =
    status === 'authorized' &&
    permissions.includes('admin.access');

  const hasPermission = (
    permission: AdminPermission,
  ): boolean =>
    canAccessAdmin && permissions.includes(permission);

  const accessValue: AdminAccessContextValue = {
    status,
    access: status === 'authorized'
      ? {
          userId: accessUserId ?? defaultUser.id,
          roles: ['ADMIN'],
          permissions,
        }
      : null,
    error: status === 'error'
      ? 'Private test error'
      : null,
    canAccessAdmin,
    hasPermission,
    hasAllPermissions: (required) =>
      required.length > 0 &&
      required.every(hasPermission),
    hasAnyPermission: (required) =>
      required.some(hasPermission),
    hasRole: (role) =>
      canAccessAdmin && role === 'ADMIN',
    refresh: refreshAccess,
  };

  const authValue: AuthValue = {
    user,
    busy,
    signIn: async () => {},
    signUp: async () => {},
    signOut: async () => {},
    getAccessToken,
    invalidateSession: () => {},
  };

  return (
    <MemoryRouter>
      <Context.Provider value={authValue}>
        <AdminAccessContext.Provider value={accessValue}>
          {children ?? <AdminDashboardPage />}
        </AdminAccessContext.Provider>
      </Context.Provider>
    </MemoryRouter>
  );
}