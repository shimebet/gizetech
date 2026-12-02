import { createContext } from 'react';
import type { AuthUser, RegisterInput } from './auth-api';

export type AuthContextValue = {
  user: AuthUser | null;
  busy: boolean;

  signIn: (
    identifier: string,
    password: string,
  ) => Promise<void>;

  signUp: (input: RegisterInput) => Promise<void>;

  signOut: () => Promise<void>;

  getAccessToken: (
    rejectedToken?: string,
  ) => Promise<string | null>;

  invalidateSession: (
    rejectedToken: string,
  ) => void;
};

export const Context = createContext<AuthContextValue | null>(null);
