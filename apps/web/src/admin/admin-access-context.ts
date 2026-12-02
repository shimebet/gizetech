import { createContext } from 'react';

import type {
  AdminAccess,
  AdminPermission,
  AdminRole,
} from './admin-access.types';

export type AdminAccessStatus =
  | 'unauthenticated'
  | 'loading'
  | 'authorized'
  | 'denied'
  | 'error';

export interface AdminAccessContextValue {
  readonly status: AdminAccessStatus;

  readonly access: AdminAccess | null;

  readonly error: string | null;

  readonly canAccessAdmin: boolean;

  readonly hasPermission: (
    permission: AdminPermission,
  ) => boolean;

  readonly hasAllPermissions: (
    permissions: readonly AdminPermission[],
  ) => boolean;

  readonly hasAnyPermission: (
    permissions: readonly AdminPermission[],
  ) => boolean;

  readonly hasRole: (
    role: AdminRole,
  ) => boolean;

  readonly refresh: () => void;
}

export const AdminAccessContext =
  createContext<AdminAccessContextValue | null>(
    null,
  );