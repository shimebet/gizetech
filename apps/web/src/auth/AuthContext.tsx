import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';

import type { ReactNode } from 'react';

import * as api from './auth-api';
import { Context } from './auth-context';

import type {
  AuthUser,
  AuthTokens,
  RegisterInput,
} from './auth-api';

type Session = {
  user: AuthUser;
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
  issuedAccessTokens: Set<string>;
};

type RefreshTask = {
  session: Session;
  promise: Promise<string | null>;
};



const REFRESH_BUFFER_MS = 30_000;

function validTokens(
  data: Omit<AuthTokens, 'user'>,
): boolean {
  return (
    typeof data.accessToken === 'string' &&
    data.accessToken.length > 0 &&
    typeof data.refreshToken === 'string' &&
    data.refreshToken.length > 0 &&
    Number.isFinite(data.expiresIn) &&
    data.expiresIn > 0
  );
}

export function AuthProvider({
  children,
}: {
  children: ReactNode;
}) {
  const session = useRef<Session | null>(null);

  const refreshInFlight = useRef<RefreshTask | null>(null);

  const generation = useRef(0);

  const [user, setUser] = useState<AuthUser | null>(null);

  const [busy, setBusy] = useState(false);

  const clear = useCallback(() => {
    generation.current += 1;
    session.current = null;
    refreshInFlight.current = null;
    setUser(null);
  }, []);

  const signIn = useCallback(
    async (identifier: string, password: string) => {
      const operation = ++generation.current;

      setBusy(true);

      try {
        const data = await api.login(identifier, password);

        if (
          !validTokens(data) ||
          !data.user ||
          data.user.status !== 'ACTIVE'
        ) {
          throw new Error('Invalid authentication response.');
        }

        if (generation.current !== operation) {
          void api.logout(data.refreshToken).catch(() => {});
          throw new Error('Authentication request cancelled.');
        }

        refreshInFlight.current = null;

        session.current = {
          user: data.user,
          issuedAccessTokens: new Set([data.accessToken]),
          accessToken: data.accessToken,
          refreshToken: data.refreshToken,
          expiresAt: Date.now() + data.expiresIn * 1000,
        };

        setUser(data.user);
      } finally {
        if (generation.current === operation) {
          setBusy(false);
        }
      }
    },
    [],
  );

  const signUp = useCallback(
    async (input: RegisterInput) => {
      const operation = ++generation.current;

      setBusy(true);

      try {
        await api.register(input);

        if (generation.current !== operation) {
          throw new Error('Registration request cancelled.');
        }

        await signIn(input.email, input.password);
      } finally {
        if (generation.current === operation) {
          setBusy(false);
        }
      }
    },
    [signIn],
  );

  const signOut = useCallback(async () => {
    const token = session.current?.refreshToken;

    clear();
    setBusy(false);

    if (token) {
      try {
        await api.logout(token);
      } catch {
        // Local credentials have already been cleared.
      }
    }
  }, [clear]);

  const invalidateSession = useCallback(
    (rejectedToken: string) => {
      if (session.current?.accessToken === rejectedToken) {
        void signOut();
      }
    },
    [signOut],
  );

  const getAccessToken = useCallback(
    async (
      rejectedToken?: string,
    ): Promise<string | null> => {
      const current = session.current;

      if (!current) {
        return null;
      }

      // Never retry a request belonging to another session.
      if (
        rejectedToken !== undefined &&
        !current.issuedAccessTokens.has(rejectedToken)
      ) {
        return null;
      }

      const pending = refreshInFlight.current;

      if (pending?.session === current) {
        return pending.promise;
      }

      const rejectedCurrentToken =
        rejectedToken === current.accessToken;

      const nearExpiration =
        Date.now() >= current.expiresAt - REFRESH_BUFFER_MS;

      if (!rejectedCurrentToken && !nearExpiration) {
        return current.accessToken;
      }

      const operation = generation.current;

      const task = (async (): Promise<string | null> => {
        try {
          const updated = await api.refresh(
            current.refreshToken,
          );

          if (
            session.current !== current ||
            generation.current !== operation
          ) {
            if (validTokens(updated)) {
              void api.logout(updated.refreshToken)
                .catch(() => {});
            }

            return null;
          }

          if (!validTokens(updated)) {
            clear();
            setBusy(false);
            return null;
          }

          session.current = {
            ...current,
            issuedAccessTokens: new Set([
              ...current.issuedAccessTokens,
              updated.accessToken,
            ]),
            accessToken: updated.accessToken,
            refreshToken: updated.refreshToken,
            expiresAt:
              Date.now() + updated.expiresIn * 1000,
          };

          return updated.accessToken;
        } catch {
          if (
            session.current === current &&
            generation.current === operation
          ) {
            clear();
            setBusy(false);
          }

          return null;
        }
      })();

      refreshInFlight.current = {
        session: current,
        promise: task,
      };

      try {
        return await task;
      } finally {
        if (refreshInFlight.current?.promise === task) {
          refreshInFlight.current = null;
        }
      }
    },
    [clear],
  );

  useEffect(() => {
    return () => {
      generation.current += 1;
      session.current = null;
      refreshInFlight.current = null;
    };
  }, []);

  return (
    <Context.Provider
      value={{
        user,
        busy,
        signIn,
        signUp,
        signOut,
        getAccessToken,
        invalidateSession,
      }}
    >
      {children}
    </Context.Provider>
  );
}
