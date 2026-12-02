import { useContext } from 'react';
import { Context } from './auth-context';

export function useAuth() {
  const value = useContext(Context);

  if (!value) {
    throw new Error('AuthProvider is missing');
  }

  return value;
}
