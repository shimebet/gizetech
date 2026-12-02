export class ApiRequestError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiRequestError';
    this.status = status;
  }
}

export type AccessTokenProvider = (
  rejectedToken?: string,
) => Promise<string | null>;

export type SessionInvalidator = (
  rejectedToken: string,
) => void;

export type AuthenticatedRequestOptions = RequestInit & {
  retryUnauthorized?: boolean;
};

function validateApiPath(path: string): string {
  if (!path.startsWith('/api/v1/')) {
    throw new ApiRequestError('Invalid API path.', 0);
  }

  const url = new URL(path, window.location.origin);

  if (
    url.origin !== window.location.origin ||
    !url.pathname.startsWith('/api/v1/')
  ) {
    throw new ApiRequestError('Invalid API destination.', 0);
  }

  return url.pathname + url.search;
}

function getErrorMessage(status: number): string {
  const messages: Record<number, string> = {
    400: 'Please check the submitted information.',
    401: 'Your session has expired. Please sign in again.',
    403: 'You do not have permission to perform this action.',
    404: 'The requested resource was not found.',
    409: 'The request conflicts with existing information.',
    422: 'The submitted information is invalid.',
    429: 'Too many requests. Please try again later.',
    500: 'An internal server error occurred.',
    503: 'The service is temporarily unavailable.',
  };

  return messages[status] ??
    'The API request could not be completed.';
}

export function createAuthenticatedApi(
  getAccessToken: AccessTokenProvider,
  invalidateSession?: SessionInvalidator,
) {
  return async function authenticatedRequest<T>(
    path: string,
    options: AuthenticatedRequestOptions = {},
  ): Promise<T> {
    const safePath = validateApiPath(path);

    const {
      retryUnauthorized = true,
      ...requestOptions
    } = options;

    const method = (
      requestOptions.method ?? 'GET'
    ).toUpperCase();

    const canRetry =
      retryUnauthorized &&
      (method === 'GET' || method === 'HEAD');

    const initialToken = await getAccessToken();

    if (!initialToken) {
      throw new ApiRequestError(
        getErrorMessage(401),
        401,
      );
    }

    async function execute(
      accessToken: string,
    ): Promise<Response> {
      const headers = new Headers(
        requestOptions.headers,
      );

      headers.set(
        'Authorization',
        `Bearer ${accessToken}`,
      );

      if (
        typeof requestOptions.body === 'string' &&
        !headers.has('Content-Type')
      ) {
        headers.set(
          'Content-Type',
          'application/json',
        );
      }

      try {
        return await fetch(safePath, {
          ...requestOptions,
          method,
          headers,
          cache: 'no-store',
          redirect: 'error',
          credentials: 'same-origin',
        });
      } catch (reason) {
        if (
          reason instanceof Error &&
          reason.name === 'AbortError'
        ) {
          throw reason;
        }

        throw new ApiRequestError(
          'Unable to connect to the Gize Tech API.',
          0,
        );
      }
    }

    let activeToken = initialToken;

    let response = await execute(activeToken);

    if (response.status === 401 && canRetry) {
      const refreshedToken = await getAccessToken(
        activeToken,
      );

      if (
        refreshedToken &&
        refreshedToken !== activeToken
      ) {
        activeToken = refreshedToken;

        response = await execute(activeToken);
      }
    }

    if (response.status === 401) {
      if (canRetry) {
        invalidateSession?.(activeToken);
      }

      throw new ApiRequestError(
        canRetry
          ? getErrorMessage(401)
          : 'Authentication rejected. Please verify your session before submitting again.',
        401,
      );
    }

    if (!response.ok) {
      throw new ApiRequestError(
        getErrorMessage(response.status),
        response.status,
      );
    }

    if (
      response.status === 204 ||
      response.status === 205 ||
      method === 'HEAD'
    ) {
      return undefined as T;
    }

    try {
      return (await response.json()) as T;
    } catch {
      throw new ApiRequestError(
        'The server returned an invalid response.',
        response.status,
      );
    }
  };
}