import type { ReactNode } from 'react';

import {
  Navigate,
  Outlet,
  useLocation,
  Link as RouterLink,
} from 'react-router-dom';

import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Paper,
  Stack,
  Typography,
} from '@mui/material';

import { useAuth } from '../auth/useAuth';

import { useAdminAccess } from './useAdminAccess';

export function AdminProtectedRoute({
  children,
}: {
  children?: ReactNode;
}) {
  const { user, busy, signOut } = useAuth();

  const {
    status,
    canAccessAdmin,
    refresh,
  } = useAdminAccess();

  const location = useLocation();

  if (busy) {
    return (
      <Box
        role="status"
        aria-live="polite"
        sx={{
          minHeight: '60vh',
          display: 'grid',
          placeItems: 'center',
          p: 3,
        }}
      >
        <Stack spacing={2} sx={{ alignItems: 'center' }}>
          <CircularProgress />
          <Typography>
            Checking authentication...
          </Typography>
        </Stack>
      </Box>
    );
  }

  if (!user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: location.pathname + location.search,
        }}
      />
    );
  }

  if (
    status === 'loading' ||
    status === 'unauthenticated'
  ) {
    return (
      <Box
        role="status"
        aria-live="polite"
        sx={{
          minHeight: '60vh',
          display: 'grid',
          placeItems: 'center',
          p: 3,
        }}
      >
        <Stack spacing={2} sx={{ alignItems: 'center' }}>
          <CircularProgress />
          <Typography>
            Verifying administrator permissions...
          </Typography>
        </Stack>
      </Box>
    );
  }

  if (
    status !== 'authorized' ||
    !canAccessAdmin
  ) {
    const unavailable = status === 'error';

    return (
      <Box
        sx={{
          minHeight: '60vh',
          display: 'grid',
          placeItems: 'center',
          p: 3,
        }}
      >
        <Paper
          elevation={2}
          sx={{
            width: '100%',
            maxWidth: 520,
            p: { xs: 3, sm: 4 },
          }}
        >
          <Stack spacing={3}>
            <Typography
              variant="h5"
              sx={{ fontWeight: 700 }}
            >
              {unavailable
                ? 'Authorization unavailable'
                : 'Administration access denied'}
            </Typography>

            <Alert
              severity={unavailable ? 'warning' : 'error'}
            >
              {unavailable
                ? 'Unable to verify your administrator permissions. Please try again.'
                : 'Your account does not have permission to access the administration portal.'}
            </Alert>

            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={1}
              sx={{ flexWrap: 'wrap' }}
              useFlexGap
            >
              <Button
                variant="contained"
                onClick={refresh}
              >
                Check access again
              </Button>

              <Button
                variant="outlined"
                component={RouterLink}
                to="/"
              >
                Public website
              </Button>

              <Button
                color="inherit"
                onClick={() => {
                  void signOut();
                }}
              >
                Sign out
              </Button>
            </Stack>
          </Stack>
        </Paper>
      </Box>
    );
  }

  return children === undefined
    ? <Outlet />
    : <>{children}</>;
}