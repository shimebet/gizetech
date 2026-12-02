import { Navigate, useLocation } from 'react-router-dom';

export function AdminLoginBridge() {
  const location = useLocation();

  const from = (
    location.state as { from?: unknown } | null
  )?.from;

  return (
    <Navigate
      to="/login"
      replace
      state={{ from: from ?? '/admin' }}
    />
  );
}
