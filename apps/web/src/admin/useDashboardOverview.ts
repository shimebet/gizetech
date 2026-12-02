import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';

import { useAuth } from '../auth/useAuth';
import { ApiRequestError } from '../auth/authenticated-api';

import { useAdminAccess } from './useAdminAccess';
import { createDashboardApi } from './dashboard.api';

import type { DashboardOverview } from './dashboard.types';

export type DashboardStatus =
  | 'unauthenticated'
  | 'loading'
  | 'ready'
  | 'denied'
  | 'error';

interface DashboardSnapshot {
  readonly requestIdentity: object;
  readonly status: 'ready' | 'denied' | 'error';
  readonly data: DashboardOverview | null;
  readonly error: string | null;
}

export interface DashboardState {
  readonly status: DashboardStatus;
  readonly data: DashboardOverview | null;
  readonly error: string | null;
  readonly refresh: () => void;
}

function getErrorMessage(error: unknown): string {
  if (error instanceof ApiRequestError) {
    switch (error.status) {
      case 401:
        return 'Your session is no longer available.';

      case 403:
        return 'You do not have access to these statistics.';

      case 429:
        return 'Too many requests. Please try again shortly.';

      case 503:
        return 'Dashboard service is temporarily unavailable.';

      default:
        return 'Unable to load dashboard statistics.';
    }
  }

  return 'Unable to load dashboard statistics.';
}

export function useDashboardOverview(): DashboardState {
  const {
    user,
    busy,
    getAccessToken,
    invalidateSession,
  } = useAuth();

  const {
    status: accessStatus,
    access,
    refresh: refreshAccess,
  } = useAdminAccess();

  const [revision, setRevision] = useState(0);

  const [snapshot, setSnapshot] =
    useState<DashboardSnapshot | null>(null);

  const getOverview = useMemo(
    () => createDashboardApi(
      getAccessToken,
      invalidateSession,
    ),
    [getAccessToken, invalidateSession],
  );

  const refresh = useCallback(() => {
    setRevision((current) => current + 1);
  }, []);

  const authorized = Boolean(
    !busy &&
    user &&
    user.status === 'ACTIVE' &&
    accessStatus === 'authorized' &&
    access &&
    access.userId === user.id &&
    access.permissions.includes('admin.access') &&
    access.permissions.includes('dashboard.read'),
  );

  // A new identity is required after any interruption or
  // change to the authenticated request context.
  const requestIdentity = useMemo(
    () => ({
      authorized,
      busy,
      accessStatus,
      user,
      access,
      revision,
      getOverview,
    }),
    [
      authorized,
      busy,
      accessStatus,
      user,
      access,
      revision,
      getOverview,
    ],
  );

  useEffect(() => {
    const {
      authorized,
      user: owner,
      access: permissionSnapshot,
      getOverview,
    } = requestIdentity;

    if (!authorized || !owner || !permissionSnapshot) {
      return;
    }

    const controller = new AbortController();

    let active = true;

    async function load(): Promise<void> {
      if (!owner || !permissionSnapshot) {
        return;
      }

      try {
        const data = await getOverview(
          owner.id,
          permissionSnapshot,
          controller.signal,
        );

        if (!active || controller.signal.aborted) {
          return;
        }

        setSnapshot({
          requestIdentity,
          status: 'ready',
          data,
          error: null,
        });
      } catch (error: unknown) {
        if (!active || controller.signal.aborted) {
          return;
        }

        const denied =
          error instanceof ApiRequestError &&
          (error.status === 401 || error.status === 403);

        setSnapshot({
          requestIdentity,
          status: denied ? 'denied' : 'error',
          data: null,
          error: getErrorMessage(error),
        });
      }
    }

    void load();

    return () => {
      active = false;
      controller.abort();
    };
  }, [requestIdentity]);

  // Never reuse a snapshot belonging to an earlier request
  // identity, even if the same user and access objects return.
  const currentSnapshot =
    authorized &&
    snapshot &&
    snapshot.requestIdentity === requestIdentity
      ? snapshot
      : null;

  const retry = useCallback(() => {
    if (
      accessStatus === 'denied' ||
      accessStatus === 'error' ||
      currentSnapshot?.status === 'denied'
    ) {
      refreshAccess();
    }

    refresh();
  }, [
    accessStatus,
    currentSnapshot,
    refreshAccess,
    refresh,
  ]);

  if (busy) {
    return {
      status: 'loading',
      data: null,
      error: null,
      refresh: retry,
    };
  }

  if (!user) {
    return {
      status: 'unauthenticated',
      data: null,
      error: null,
      refresh: retry,
    };
  }

  if (accessStatus === 'loading') {
    return {
      status: 'loading',
      data: null,
      error: null,
      refresh: retry,
    };
  }

  if (accessStatus === 'error') {
    return {
      status: 'error',
      data: null,
      error: 'Unable to verify dashboard permissions.',
      refresh: retry,
    };
  }

  if (!authorized) {
    return {
      status: 'denied',
      data: null,
      error: 'Dashboard access denied.',
      refresh: retry,
    };
  }

  if (!currentSnapshot) {
    return {
      status: 'loading',
      data: null,
      error: null,
      refresh: retry,
    };
  }

  return {
    status: currentSnapshot.status,
    data: currentSnapshot.data,
    error: currentSnapshot.error,
    refresh: retry,
  };
}