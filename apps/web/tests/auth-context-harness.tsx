import { act, useEffect } from 'react';
import { createRoot } from 'react-dom/client';

import { AuthProvider } from '../src/auth/AuthContext';
import { useAuth } from '../src/auth/useAuth';

type Auth = ReturnType<typeof useAuth>;

type MockHandler = (
  path: string,
  body: Record<string, unknown>,
) => Response | Promise<Response>;

type TestResult = {
  name: string;
  passed: boolean;
  error?: string;
};

const originalFetch = globalThis.fetch;

const userA = {
  id: 'test-user-a',
  username: 'test-a',
  email: 'test-a@example.invalid',
  status: 'ACTIVE',
};

const userB = {
  id: 'test-user-b',
  username: 'test-b',
  email: 'test-b@example.invalid',
  status: 'ACTIVE',
};

function response(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json',
    },
  });
}

function tokens(
  accessToken: string,
  refreshToken: string,
  expiresIn = 900,
) {
  return {
    accessToken,
    refreshToken,
    expiresIn,
  };
}

function equal(
  actual: unknown,
  expected: unknown,
  message: string,
) {
  if (!Object.is(actual, expected)) {
    throw new Error(message);
  }
}

function installMock(handler: MockHandler) {
  globalThis.fetch = async (input, options) => {
    const path = String(input);

    if (!path.startsWith('/api/v1/auth/')) {
      throw new Error('Unexpected test request.');
    }

    const body = typeof options?.body === 'string'
      ? JSON.parse(options.body)
      : {};

    return handler(path, body);
  };
}

async function withProvider(
  run: (getAuth: () => Auth) => Promise<void>,
) {
  const container = document.createElement('div');

  document.body.appendChild(container);

  const root = createRoot(container);

  let current: Auth | null = null;

  function Probe() {
    const auth = useAuth();

    useEffect(() => {
      current = auth;
    }, [auth]);

    return null;
  }

  try {
    await act(async () => {
      root.render(
        <AuthProvider>
          <Probe />
        </AuthProvider>,
      );
    });

    await run(() => {
      if (!current) {
        throw new Error('AuthProvider unavailable.');
      }

      return current;
    });
  } finally {
    try {
      await act(async () => {
        root.unmount();
      });
    } finally {
      container.remove();
      globalThis.fetch = originalFetch;
    }
  }
}

export async function runAuthContextTests() {
  const results: TestResult[] = [];

  Object.assign(globalThis, {
    IS_REACT_ACT_ENVIRONMENT: true,
  });

  async function test(
    name: string,
    run: () => Promise<void>,
  ) {
    try {
      await run();

      results.push({
        name,
        passed: true,
      });

      console.log('PASS:', name);
    } catch (error) {
      const message = error instanceof Error
        ? error.message
        : String(error);

      results.push({
        name,
        passed: false,
        error: message,
      });

      console.error('FAIL:', name, message);
    }
  }

  await test('S01: Successful sign-in', async () => {
    await withProvider(async (auth) => {
      installMock(() =>
        response({
          ...tokens('access-a', 'refresh-a'),
          user: userA,
        }),
      );

      await act(async () => {
        await auth().signIn('test-a', 'mock-password');
      });

      equal(auth().user?.id, userA.id, 'Wrong user.');
      equal(auth().busy, false, 'Busy state not cleared.');
    });
  });

  await test('S02: Invalid login response', async () => {
    await withProvider(async (auth) => {
      installMock(() =>
        response({
          ...tokens('', 'refresh-a'),
          user: userA,
        }),
      );

      let rejected = false;

      await act(async () => {
        try {
          await auth().signIn('test-a', 'mock-password');
        } catch {
          rejected = true;
        }
      });

      equal(rejected, true, 'Invalid login accepted.');
      equal(auth().user, null, 'Unexpected session.');
      equal(auth().busy, false, 'Busy state not cleared.');
    });
  });

  await test('S03: Valid token retrieval', async () => {
    await withProvider(async (auth) => {
      let refreshCalls = 0;

      installMock((path) => {
        if (path.endsWith('/refresh')) {
          refreshCalls++;
        }

        return response({
          ...tokens('access-a', 'refresh-a'),
          user: userA,
        });
      });

      await act(async () => {
        await auth().signIn('test-a', 'mock-password');
      });

      equal(
        await auth().getAccessToken(),
        'access-a',
        'Wrong access token.',
      );

      equal(refreshCalls, 0, 'Unnecessary refresh.');
    });
  });

  await test('S04: Proactive token refresh', async () => {
    await withProvider(async (auth) => {
      let refreshCalls = 0;

      installMock((path, body) => {
        if (path.endsWith('/refresh')) {
          refreshCalls++;

          equal(
            body.refreshToken,
            'refresh-a',
            'Wrong refresh token.',
          );

          return response(
            tokens('access-b', 'refresh-b'),
          );
        }

        return response({
          ...tokens('access-a', 'refresh-a', 1),
          user: userA,
        });
      });

      await act(async () => {
        await auth().signIn('test-a', 'mock-password');
      });

      await act(async () => {
        equal(
          await auth().getAccessToken(),
          'access-b',
          'Proactive refresh failed.',
        );
      });

      equal(refreshCalls, 1, 'Wrong refresh count.');
    });
  });

  await test('S05: Forced token refresh', async () => {
    await withProvider(async (auth) => {
      let refreshCalls = 0;

      installMock((path) => {
        if (path.endsWith('/refresh')) {
          refreshCalls++;

          return response(
            tokens('access-b', 'refresh-b'),
          );
        }

        return response({
          ...tokens('access-a', 'refresh-a'),
          user: userA,
        });
      });

      await act(async () => {
        await auth().signIn('test-a', 'mock-password');
      });

      await act(async () => {
        equal(
          await auth().getAccessToken('access-a'),
          'access-b',
          'Forced refresh failed.',
        );
      });

      equal(refreshCalls, 1, 'Wrong refresh count.');
    });
  });

  await test('S06: Concurrent refresh deduplication', async () => {
    await withProvider(async (auth) => {
      let refreshCalls = 0;

      installMock(async (path) => {
        if (path.endsWith('/refresh')) {
          refreshCalls++;

          await new Promise<void>((resolve) => {
            setTimeout(resolve, 30);
          });

          return response(
            tokens('access-b', 'refresh-b'),
          );
        }

        return response({
          ...tokens('access-a', 'refresh-a'),
          user: userA,
        });
      });

      await act(async () => {
        await auth().signIn('test-a', 'mock-password');
      });

      await act(async () => {
        const values = await Promise.all([
          auth().getAccessToken('access-a'),
          auth().getAccessToken('access-a'),
          auth().getAccessToken('access-a'),
        ]);

        for (const value of values) {
          equal(value, 'access-b', 'Wrong refreshed token.');
        }
      });

      equal(refreshCalls, 1, 'Duplicate refresh detected.');
    });
  });

  await test('S07: Refresh token rotation', async () => {
    await withProvider(async (auth) => {
      const received: unknown[] = [];

      installMock((path, body) => {
        if (path.endsWith('/refresh')) {
          received.push(body.refreshToken);

          return received.length === 1
            ? response(tokens('access-b', 'refresh-b'))
            : response(tokens('access-c', 'refresh-c'));
        }

        return response({
          ...tokens('access-a', 'refresh-a'),
          user: userA,
        });
      });

      await act(async () => {
        await auth().signIn('test-a', 'mock-password');
      });

      await act(async () => {
        await auth().getAccessToken('access-a');
        await auth().getAccessToken('access-b');
      });

      equal(received.length, 2, 'Wrong refresh count.');
      equal(received[0], 'refresh-a', 'Wrong first token.');
      equal(received[1], 'refresh-b', 'Rotation not applied.');

      equal(
        await auth().getAccessToken(),
        'access-c',
        'Latest token unavailable.',
      );
    });
  });

  await test('S08: Cross-session token isolation', async () => {
    await withProvider(async (auth) => {
      let refreshCalls = 0;

      installMock((path, body) => {
        if (path.endsWith('/logout')) {
          return response({ message: 'Signed out' });
        }

        if (path.endsWith('/refresh')) {
          refreshCalls++;
          return response({}, 401);
        }

        if (body.identifier === 'test-b') {
          return response({
            ...tokens('access-b', 'refresh-b'),
            user: userB,
          });
        }

        return response({
          ...tokens('access-a', 'refresh-a'),
          user: userA,
        });
      });

      await act(async () => {
        await auth().signIn('test-a', 'mock-password');
        await auth().signOut();
        await auth().signIn('test-b', 'mock-password');
      });

      await act(async () => {
        equal(
          await auth().getAccessToken('access-a'),
          null,
          'Cross-session token recovery permitted.',
        );

        auth().invalidateSession('access-a');
      });

      equal(auth().user?.id, userB.id, 'New session lost.');
      equal(refreshCalls, 0, 'Unexpected refresh.');

      equal(
        await auth().getAccessToken(),
        'access-b',
        'New session token unavailable.',
      );
    });
  });

  await test('S09: Invalid refresh response clears session', async () => {
    await withProvider(async (auth) => {
      installMock((path) => {
        if (path.endsWith('/refresh')) {
          return response(tokens('', 'refresh-b'));
        }

        return response({
          ...tokens('access-a', 'refresh-a'),
          user: userA,
        });
      });

      await act(async () => {
        await auth().signIn('test-a', 'mock-password');
      });

      await act(async () => {
        equal(
          await auth().getAccessToken('access-a'),
          null,
          'Invalid refresh response accepted.',
        );
      });

      equal(auth().user, null, 'Session not cleared.');
      equal(auth().busy, false, 'Busy state not cleared.');

      equal(
        await auth().getAccessToken(),
        null,
        'Invalid credentials retained.',
      );
    });
  });

  await test('S10: HTTP 401 refresh failure clears session', async () => {
    await withProvider(async (auth) => {
      installMock((path) => {
        if (path.endsWith('/refresh')) {
          return response({}, 401);
        }

        return response({
          ...tokens('access-a', 'refresh-a'),
          user: userA,
        });
      });

      await act(async () => {
        await auth().signIn('test-a', 'mock-password');
      });

      await act(async () => {
        equal(
          await auth().getAccessToken('access-a'),
          null,
          'Rejected refresh returned a token.',
        );
      });

      equal(auth().user, null, 'Expired session retained.');

      equal(
        await auth().getAccessToken(),
        null,
        'Expired access token retained.',
      );
    });
  });

  await test('S11: Logout during pending refresh', async () => {
    await withProvider(async (auth) => {
      let releaseRefresh!: (value: Response) => void;

      const pendingRefresh = new Promise<Response>(
        (resolve) => {
          releaseRefresh = resolve;
        },
      );

      const revoked: unknown[] = [];

      installMock((path, body) => {
        if (path.endsWith('/refresh')) {
          return pendingRefresh;
        }

        if (path.endsWith('/logout')) {
          revoked.push(body.refreshToken);

          return response({
            message: 'Signed out',
          });
        }

        return response({
          ...tokens('access-a', 'refresh-a'),
          user: userA,
        });
      });

      await act(async () => {
        await auth().signIn('test-a', 'mock-password');
      });

      await act(async () => {
        const pending =
          auth().getAccessToken('access-a');

        await auth().signOut();

        releaseRefresh(
          response(tokens('access-b', 'refresh-b')),
        );

        equal(
          await pending,
          null,
          'Pending refresh restored logged-out session.',
        );
      });

      equal(auth().user, null, 'Logged-out user restored.');

      equal(
        revoked.includes('refresh-a'),
        true,
        'Original refresh token not revoked.',
      );

      equal(
        revoked.includes('refresh-b'),
        true,
        'Late refresh token not revoked.',
      );

      equal(
        await auth().getAccessToken(),
        null,
        'Credentials restored after logout.',
      );
    });
  });

  await test('S12: Current session invalidation', async () => {
    await withProvider(async (auth) => {
      let logoutCalls = 0;

      installMock((path) => {
        if (path.endsWith('/logout')) {
          logoutCalls++;

          return response({
            message: 'Signed out',
          });
        }

        return response({
          ...tokens('access-a', 'refresh-a'),
          user: userA,
        });
      });

      await act(async () => {
        await auth().signIn('test-a', 'mock-password');
      });

      await act(async () => {
        auth().invalidateSession('access-a');
      });

      equal(auth().user, null, 'Session not invalidated.');
      equal(logoutCalls, 1, 'Wrong logout count.');

      equal(
        await auth().getAccessToken(),
        null,
        'Invalidated token retained.',
      );
    });
  });

  await test('S13: Registration and automatic sign-in', async () => {
    await withProvider(async (auth) => {
      const requests: string[] = [];

      installMock((path, body) => {
        requests.push(path);

        if (path.endsWith('/register')) {
          equal(
            body.email,
            userA.email,
            'Wrong registration email.',
          );

          return response({
            message: 'Registered',
            user: userA,
          }, 201);
        }

        if (path.endsWith('/login')) {
          equal(
            body.identifier,
            userA.email,
            'Automatic login identifier incorrect.',
          );

          return response({
            ...tokens('access-a', 'refresh-a'),
            user: userA,
          });
        }

        throw new Error('Unexpected request.');
      });

      await act(async () => {
        await auth().signUp({
          email: userA.email,
          username: userA.username,
          password: 'mock-password',
        });
      });

      equal(requests.length, 2, 'Wrong request count.');

      equal(
        requests[0],
        '/api/v1/auth/register',
        'Registration request missing.',
      );

      equal(
        requests[1],
        '/api/v1/auth/login',
        'Automatic login missing.',
      );

      equal(auth().user?.id, userA.id, 'Wrong user.');
      equal(auth().busy, false, 'Busy state not cleared.');
    });
  });

  await test('S14: Cancelled pending login', async () => {
    await withProvider(async (auth) => {
      let releaseLogin!: (value: Response) => void;

      const pendingLogin = new Promise<Response>(
        (resolve) => {
          releaseLogin = resolve;
        },
      );

      const revoked: unknown[] = [];

      installMock((path, body) => {
        if (path.endsWith('/logout')) {
          revoked.push(body.refreshToken);

          return response({
            message: 'Signed out',
          });
        }

        return pendingLogin;
      });

      await act(async () => {
        const pending = auth()
          .signIn('test-a', 'mock-password')
          .then(() => false, () => true);

        await auth().signOut();

        releaseLogin(
          response({
            ...tokens('access-a', 'refresh-a'),
            user: userA,
          }),
        );

        equal(
          await pending,
          true,
          'Cancelled login was accepted.',
        );
      });

      equal(auth().user, null, 'Cancelled user restored.');
      equal(auth().busy, false, 'Busy state not cleared.');

      equal(
        revoked.includes('refresh-a'),
        true,
        'Cancelled login token not revoked.',
      );
    });
  });

  await test('S15: Logout network failure', async () => {
    await withProvider(async (auth) => {
      installMock((path) => {
        if (path.endsWith('/logout')) {
          throw new TypeError('Simulated network failure');
        }

        return response({
          ...tokens('access-a', 'refresh-a'),
          user: userA,
        });
      });

      await act(async () => {
        await auth().signIn('test-a', 'mock-password');
      });

      await act(async () => {
        await auth().signOut();
      });

      equal(auth().user, null, 'Local session retained.');
      equal(auth().busy, false, 'Busy state not cleared.');

      equal(
        await auth().getAccessToken(),
        null,
        'Local token retained after logout failure.',
      );
    });
  });

  await test('S16: Previously rotated token recovery', async () => {
    await withProvider(async (auth) => {
      let refreshCalls = 0;

      installMock((path) => {
        if (path.endsWith('/refresh')) {
          refreshCalls++;

          return response(
            tokens('access-b', 'refresh-b'),
          );
        }

        return response({
          ...tokens('access-a', 'refresh-a'),
          user: userA,
        });
      });

      await act(async () => {
        await auth().signIn('test-a', 'mock-password');

        equal(
          await auth().getAccessToken('access-a'),
          'access-b',
          'Initial refresh failed.',
        );

        equal(
          await auth().getAccessToken('access-a'),
          'access-b',
          'Rotated token recovery failed.',
        );

        auth().invalidateSession('access-a');
      });

      equal(refreshCalls, 1, 'Unnecessary second refresh.');
      equal(auth().user?.id, userA.id, 'Session invalidated.');

      equal(
        await auth().getAccessToken(),
        'access-b',
        'Current token unavailable.',
      );
    });
  });

  return results;
}