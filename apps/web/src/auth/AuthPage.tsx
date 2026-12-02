import { useState } from 'react';
import { Link as RouterLink, Navigate, useLocation } from 'react-router-dom';
import { Alert, Box, Button, CircularProgress, IconButton, InputAdornment, Link, Paper, Stack, TextField, Typography } from '@mui/material';
import { LockOutlined, Visibility, VisibilityOff } from '@mui/icons-material';
import { useAuth } from './useAuth';
import { AdminAccessProvider } from '../admin/AdminAccessProvider';
import { useAdminAccess } from '../admin/useAdminAccess';
import { ADMIN_NAVIGATION, adminPath } from '../admin/admin-navigation';
function hasUnsafeRedirectCharacters(value: string): boolean {
  for (let index = 0; index < value.length; index++) {
    const code = value.charCodeAt(index);

    if (code <= 32 || code === 92 || code === 127) {
      return true;
    }
  }

  return false;
}

function resolveDestination(value: unknown): string {
  if (typeof value !== 'string' || value.length > 2048) {
    return '/account';
  }

  if (
    !value.startsWith('/') ||
    value.startsWith('//') ||
    hasUnsafeRedirectCharacters(value)
  ) {
    return '/account';
  }

  try {
    const url = new URL(value, window.location.origin);

    if (url.origin !== window.location.origin) {
      return '/account';
    }

    const pathname = decodeURIComponent(url.pathname);

    if (
      hasUnsafeRedirectCharacters(pathname) ||
      pathname.startsWith('//') ||
      pathname.includes('%')
    ) {
      return '/account';
    }

    const normalized = pathname
      .replace(/\/+$/, '')
      .toLowerCase();

    if (
      normalized === '/login' ||
      normalized === '/register' ||
      normalized === '/admin/login'
    ) {
      return '/account';
    }

    return url.pathname + url.search + url.hash;
  } catch {
    return '/account';
  }
}

function resolveLoginDestination(
  value: unknown,
  authorized: boolean,
  hasPermission: ReturnType<typeof useAdminAccess>['hasPermission']
): string {
  const safe = resolveDestination(value);
  const pathname = decodeURIComponent(
    new URL(safe, window.location.origin).pathname
  ).replace(/\/+$/, '').toLowerCase();

  const isAdmin =
    pathname === '/admin' ||
    pathname.startsWith('/admin/');

  if (!authorized) {
    if (isAdmin) {
      return '/';
    }

    return typeof value === 'string' &&
      (safe !== '/account' || value === '/account')
      ? safe
      : '/';
  }

  if (typeof value === 'string' && isAdmin) {
    const item = ADMIN_NAVIGATION.find(
      (entry) => adminPath(entry.path) === pathname
    );

    if (item && hasPermission(item.permission)) {
      return safe;
    }
  }

  if (
    typeof value === 'string' &&
    !isAdmin &&
    (safe !== '/account' || value === '/account')
  ) {
    return safe;
  }

  if (hasPermission('dashboard.read')) {
    return '/admin';
  }

  const firstAllowed = ADMIN_NAVIGATION.find(
    (entry) => hasPermission(entry.permission)
  );

  return firstAllowed
    ? adminPath(firstAllowed.path)
    : '/';
}

function AuthPageContent({ mode }: { mode: 'login' | 'register' }) {
  const { user, busy, signIn, signUp, signOut } = useAuth();
  const { status, canAccessAdmin, hasPermission, refresh } = useAdminAccess();
  const location = useLocation();
  const [identifier, setIdentifier] = useState('');
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [password, setPassword] = useState('');
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState('');
  const destination = (location.state as { from?: unknown } | null)?.from;

  if (user) {
    if (
      busy ||
      status === 'loading' ||
      status === 'unauthenticated'
    ) {
      return (
        <Box sx={{ py: 8, textAlign: 'center' }}>
          <CircularProgress />
          <Typography sx={{ mt: 2 }}>
            Verifying your account permissions...
          </Typography>
        </Box>
      );
    }

    if (
      status === 'error' ||
      (status === 'authorized' && !canAccessAdmin)
    ) {
      return (
        <Paper sx={{ p: 4, maxWidth: 520, mx: 'auto', my: 5 }}>
          <Stack spacing={2}>
            <Alert severity="warning">
              Your account is signed in, but administrator
              permissions could not be verified.
            </Alert>

            <Button variant="contained" onClick={refresh}>
              Retry verification
            </Button>

            <Button component={RouterLink} to="/">
              Continue to public website
            </Button>

            <Button onClick={() => void signOut()}>
              Sign out
            </Button>
          </Stack>
        </Paper>
      );
    }

    const authorized =
      status === 'authorized' && canAccessAdmin;

    const target = resolveLoginDestination(
      destination,
      authorized,
      hasPermission
    );

    return <Navigate to={target} replace />;
  }
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError('');
    try {
      if (mode === 'login') await signIn(identifier.trim(), password);
      else await signUp({ email: email.trim(), username: username.trim(), password, firstName: firstName.trim() || undefined, lastName: lastName.trim() || undefined });
      setPassword('');
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Authentication failed.'); }
  }
  return <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, maxWidth: 960, mx: 'auto', my: { xs: 1, md: 5 }, borderRadius: 4, overflow: 'hidden', boxShadow: 4 }}>
    <Box sx={{ bgcolor: '#173c87', color: 'white', p: { xs: 4, md: 7 }, display: 'flex', flexDirection: 'column', justifyContent: 'center', minHeight: { xs: 220, md: 530 } }}>
      <Typography variant="h4" sx={{ fontWeight: 800 }}>GIZE TECH</Typography>
      <Typography variant="h3" sx={{ fontSize: { xs: 30, md: 42 }, fontWeight: 800, mt: 4 }}>One platform. More possibilities.</Typography>
      <Typography sx={{ mt: 3, opacity: .9 }}>News, sport, entertainment, digital services, training, promotions, marketplace and AI assistance.</Typography>
      <Typography sx={{ mt: 5, opacity: .8 }}>Secure account access</Typography>
    </Box>
    <Paper square elevation={0} sx={{ p: { xs: 3, sm: 5 }, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
      <Stack spacing={2.5} component="form" onSubmit={(event) => void submit(event)}>
        <LockOutlined color="primary" fontSize="large" />
        <Typography variant="h4" sx={{ fontWeight: 800 }}>{mode === 'login' ? 'Welcome back' : 'Create an account'}</Typography>
        <Typography color="text.secondary">{mode === 'login' ? 'Sign in to continue to Gize Tech.' : 'Register to access your Gize Tech account.'}</Typography>
        {error && <Alert severity="error" role="alert">{error}</Alert>}
        {mode === 'register' ? <>
          <TextField label="Email address" type="email" required autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} slotProps={{ htmlInput: { maxLength: 191 } }} />
          <TextField label="Username" required autoComplete="username" value={username} onChange={e => setUsername(e.target.value)} slotProps={{ htmlInput: { minLength: 3, maxLength: 100, pattern: '[a-zA-Z0-9_.-]+' } }} />
          <TextField label="First name (optional)" value={firstName} onChange={e => setFirstName(e.target.value)} slotProps={{ htmlInput: { maxLength: 100 } }} />
          <TextField label="Last name (optional)" value={lastName} onChange={e => setLastName(e.target.value)} slotProps={{ htmlInput: { maxLength: 100 } }} />
        </> : <TextField label="Email or username" required autoComplete="username" value={identifier} onChange={e => setIdentifier(e.target.value)} />}
        <TextField label="Password" required type={visible ? 'text' : 'password'} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} value={password} onChange={e => setPassword(e.target.value)} helperText={mode === 'register' ? 'Use 12–128 characters.' : undefined} slotProps={{ htmlInput: mode === 'register' ? { minLength: 12, maxLength: 128 } : undefined, input: { endAdornment: <InputAdornment position="end"><IconButton aria-label={visible ? 'Hide password' : 'Show password'} onClick={() => setVisible(v => !v)} edge="end">{visible ? <VisibilityOff /> : <Visibility />}</IconButton></InputAdornment> }}} />
        <Button type="submit" size="large" variant="contained" disabled={busy} startIcon={busy ? <CircularProgress size={18} color="inherit" /> : undefined}>{mode === 'login' ? 'Sign in' : 'Create account'}</Button>
        <Typography sx={{ textAlign: "center" }} variant="body2">{mode === 'login' ? 'New to Gize Tech? ' : 'Already have an account? '}<Link component={RouterLink} to={mode === 'login' ? '/register' : '/login'}>{mode === 'login' ? 'Create an account' : 'Sign in'}</Link></Typography>
      </Stack>
    </Paper>
  </Box>;
}

export default function AuthPage(
  props: { mode: 'login' | 'register' }
) {
  return (
    <AdminAccessProvider>
      <AuthPageContent {...props} />
    </AdminAccessProvider>
  );
}
