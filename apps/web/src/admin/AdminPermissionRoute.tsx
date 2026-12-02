import type { ReactNode } from 'react';

import {
  Link as RouterLink,
  Outlet,
} from 'react-router-dom';

import {
  Alert,
  Box,
  Button,
  Paper,
  Stack,
  Typography,
} from '@mui/material';

import {
  isAdminPermission,
} from './admin-access.types';

import type {
  AdminPermission,
} from './admin-access.types';

import { useAdminAccess } from './useAdminAccess';

import {
  AdminProtectedRoute,
} from './AdminProtectedRoute';

interface AdminPermissionRouteProps {
  readonly permissions: readonly AdminPermission[];
  readonly mode?: 'ALL' | 'ANY';
  readonly children?: ReactNode;
}

function PermissionContent({
  permissions,
  mode = 'ALL',
  children,
}: AdminPermissionRouteProps) {
  const {
    hasAllPermissions,
    hasAnyPermission,
  } = useAdminAccess();

  const valid =
    Array.isArray(permissions) &&
    permissions.length > 0 &&
    [...permissions].every(isAdminPermission) &&
    (mode === 'ALL' || mode === 'ANY');

  const allowed =
    valid &&
    (
      mode === 'ALL'
        ? hasAllPermissions(permissions)
        : hasAnyPermission(permissions)
    );

  if (!allowed) {
    return (
      <Box sx={{ p: { xs: 2, md: 4 } }}>
        <Paper
          variant="outlined"
          sx={{
            maxWidth: 640,
            mx: 'auto',
            p: 3,
          }}
        >
          <Stack spacing={2}>
            <Typography
              variant="h5"
              sx={{ fontWeight: 700 }}
            >
              Permission required
            </Typography>

            <Alert severity="error">
              You do not have the required permission
              to access this administration page.
            </Alert>

            <Button
              component={RouterLink}
              to="/admin"
              variant="outlined"
              sx={{ alignSelf: 'flex-start' }}
            >
              Administration home
            </Button>
          </Stack>
        </Paper>
      </Box>
    );
  }

  return children === undefined
    ? <Outlet />
    : <>{children}</>;
}

export function AdminPermissionRoute(
  props: AdminPermissionRouteProps,
) {
  return (
    <AdminProtectedRoute>
      <PermissionContent {...props} />
    </AdminProtectedRoute>
  );
}