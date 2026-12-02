import { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Button,
  CircularProgress,
  Paper,
  Stack,
  Typography,
} from '@mui/material';
import { Navigate, useLocation } from 'react-router-dom';
import type { AuthUser } from './auth-api';
import { useAuth } from './useAuth';
import {
  ApiRequestError,
  createAuthenticatedApi,
} from './authenticated-api';

type ProfileState = {
  owner: AuthUser;
  profile: AuthUser | null;
  error: string;
};

type AccountProfileProps = {
  user: AuthUser;
};

function isMatchingProfile(
  data: unknown,
  expectedUserId: string,
): data is AuthUser {
  if (!data || typeof data !== 'object') {
    return false;
  }

  const profile = data as Partial<AuthUser>;

  return (
    typeof profile.id === 'string' &&
    profile.id.length > 0 &&
    profile.id === expectedUserId &&
    typeof profile.username === 'string' &&
    profile.username.length > 0 &&
    typeof profile.email === 'string' &&
    profile.email.length > 0 &&
    profile.status === 'ACTIVE' &&
    (
      profile.firstName == null ||
      typeof profile.firstName === 'string'
    ) &&
    (
      profile.lastName == null ||
      typeof profile.lastName === 'string'
    )
  );
}

function AccountProfile({
  user,
}: AccountProfileProps) {
  const {
    getAccessToken,
    invalidateSession,
    signOut,
  } = useAuth();

  const [state, setState] =
    useState<ProfileState | null>(null);

  const api = useMemo(
    () => createAuthenticatedApi(
      getAccessToken,
      invalidateSession,
    ),
    [getAccessToken, invalidateSession],
  );

  useEffect(() => {
    let active = true;
    const controller = new AbortController();

    const expectedUserId = user.id;

    async function loadProfile() {
      try {
        const data = await api<unknown>(
          '/api/v1/auth/me',
          {
            method: 'GET',
            signal: controller.signal,
          },
        );

        if (!active || controller.signal.aborted) {
          return;
        }

        if (!isMatchingProfile(data, expectedUserId)) {
          setState({
            owner: user,
            profile: null,
            error: 'Unable to verify your account profile.',
          });

          return;
        }

        setState({
          owner: user,
          profile: data,
          error: '',
        });
      } catch (reason) {
        if (!active || controller.signal.aborted) {
          return;
        }

        const error =
          reason instanceof ApiRequestError &&
          reason.status === 401
            ? 'Your session is invalid or expired. Please sign in again.'
            : 'Unable to load your account.';

        setState({
          owner: user,
          profile: null,
          error,
        });
      }
    }

    void loadProfile();

    return () => {
      active = false;
      controller.abort();
    };
  }, [api, user]);

  // Never render state owned by an earlier authentication.
  const currentState =
    state?.owner === user ? state : null;

  const profile = currentState?.profile ?? null;
  const error = currentState?.error ?? '';
  const loading = currentState === null;

  // Apply an additional identity check before rendering.
  const displayedUser =
    profile && profile.id === user.id
      ? profile
      : user;

  return (
    <Paper
      variant="outlined"
      sx={{
        p: { xs: 3, md: 5 },
        maxWidth: 700,
        mx: 'auto',
        borderRadius: 3,
      }}
    >
      <Stack spacing={3}>
        <Typography variant="h4" sx={{ fontWeight: 800 }}>
          My account
        </Typography>

        {error && <Alert severity="warning">{error}</Alert>}

        {loading && (
          <CircularProgress aria-label="Loading account" />
        )}

        <Typography>
          <strong>Username:</strong> {displayedUser.username}
        </Typography>

        <Typography>
          <strong>Email:</strong> {displayedUser.email}
        </Typography>

        <Typography>
          <strong>Name:</strong>{' '}
          {[
            displayedUser.firstName,
            displayedUser.lastName,
          ].filter(Boolean).join(' ') || 'Not provided'}
        </Typography>

        <Typography>
          <strong>Status:</strong> {displayedUser.status}
        </Typography>

        <Button
          variant="outlined"
          onClick={() => void signOut()}
          sx={{ alignSelf: 'flex-start' }}
        >
          Sign out
        </Button>

        <Typography variant="caption" color="text.secondary">
          Session credentials are held in memory.
          Reloading the page requires signing in again.
        </Typography>
      </Stack>
    </Paper>
  );
}

export default function AccountPage() {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) {
    return (
      <Navigate
        to="/login"
        state={{
          from: location.pathname + location.search,
        }}
        replace
      />
    );
  }

  // A different account receives a fresh component instance.
  return <AccountProfile key={user.id} user={user} />;
}
