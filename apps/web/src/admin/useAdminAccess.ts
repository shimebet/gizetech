import { useContext } from 'react';

import {
  AdminAccessContext,
} from './admin-access-context';

export function useAdminAccess() {
  const value = useContext(AdminAccessContext);

  if (!value) {
    throw new Error(
      'AdminAccessProvider is missing.',
    );
  }

  return value;
}