import type { ReactNode } from 'react';

import { AdminLayout } from './AdminLayout';

import {
  AdminAccessProvider,
} from './AdminAccessProvider';

import {
  AdminProtectedRoute,
} from './AdminProtectedRoute';

export function AdminRouteBoundary({
  children,
}: {
  children?: ReactNode;
}) {
  return (
    <AdminAccessProvider>
      <AdminProtectedRoute>
        <AdminLayout>
          {children}
        </AdminLayout>
      </AdminProtectedRoute>
    </AdminAccessProvider>
  );
}