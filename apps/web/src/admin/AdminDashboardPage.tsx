import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CircularProgress from '@mui/material/CircularProgress';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import RefreshOutlined from '@mui/icons-material/RefreshOutlined';
import DashboardOutlined from '@mui/icons-material/DashboardOutlined';
import AccessTime from '@mui/icons-material/AccessTime';
import CheckCircleOutlined from '@mui/icons-material/CheckCircleOutlined';
import SecurityOutlined from '@mui/icons-material/SecurityOutlined';

import { Link as RouterLink } from 'react-router-dom';

import { useAuth } from '../auth/useAuth';
import { useAdminAccess } from './useAdminAccess';
import { useDashboardOverview } from './useDashboardOverview';

import { DashboardStatistics } from './dashboard/DashboardStatistics';

const timestampFormatter = new Intl.DateTimeFormat(
  undefined,
  {
    dateStyle: 'medium',
    timeStyle: 'medium',
  },
);

function formatTimestamp(
  value: string | undefined,
): string | null {
  if (!value) {
    return null;
  }

  const date = new Date(value);

  if (!Number.isFinite(date.getTime())) {
    return null;
  }

  return timestampFormatter.format(date);
}

export function AdminDashboardPage() {
  const { user, busy } = useAuth();

  const {
    status: accessStatus,
    access,
    canAccessAdmin,
    hasAllPermissions,
  } = useAdminAccess();

  const {
    status,
    data,
    refresh,
  } = useDashboardOverview();

  const authorized = Boolean(
    !busy &&
      user &&
      user.status === 'ACTIVE' &&
      accessStatus === 'authorized' &&
      access &&
      access.userId === user.id &&
      canAccessAdmin &&
      hasAllPermissions([
        'admin.access',
        'dashboard.read',
      ]),
  );

  const loading =
    busy ||
    status === 'loading' ||
    accessStatus === 'loading';

  const ready =
    authorized &&
    !loading &&
    status === 'ready' &&
    data !== null;

  // Statistics and timestamps are visible only for
  // the currently authorized, completed request.
  const visibleData = ready ? data : null;

  const lastUpdated = formatTimestamp(
    visibleData?.generatedAt,
  );

  const canRefresh =
    !busy &&
    Boolean(user && user.status === 'ACTIVE') &&
    !loading &&
    (
      authorized ||
      accessStatus === 'error' ||
      accessStatus === 'denied'
    );

  return (
    <Stack
      component="section"
      aria-labelledby="admin-dashboard-title"
      spacing={3}
      sx={{
        width: '100%',
        minWidth: 0,
        pb: 3,
      }}
    >
      <Card
        variant="outlined"
        sx={{
          borderRadius: 3,
          borderColor: 'divider',
          bgcolor: 'background.paper',
          boxShadow: 'none',
        }}
      >
        <CardContent
          sx={{
            p: { xs: 2, sm: 3 },
            '&:last-child': {
              pb: { xs: 2, sm: 3 },
            },
          }}
        >
          <Stack spacing={2.5}>
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={2}
              sx={{
                justifyContent: 'space-between',
                alignItems: {
                  xs: 'stretch',
                  sm: 'flex-start',
                },
              }}
            >
              <Stack
                direction="row"
                spacing={1.5}
                sx={{
                  alignItems: 'flex-start',
                  minWidth: 0,
                }}
              >
                <Box
                  aria-hidden="true"
                  sx={{
                    width: 48,
                    height: 48,
                    flexShrink: 0,
                    borderRadius: 2,
                    display: 'grid',
                    placeItems: 'center',
                    bgcolor: 'primary.main',
                    color: 'primary.contrastText',
                  }}
                >
                  <DashboardOutlined />
                </Box>

                <Box sx={{ minWidth: 0 }}>
                  <Typography
                    id="admin-dashboard-title"
                    component="h1"
                    variant="h4"
                    sx={{
                      fontWeight: 700,
                      fontSize: {
                        xs: '1.4rem',
                        sm: '1.75rem',
                        md: '2rem',
                      },
                      overflowWrap: 'anywhere',
                    }}
                  >
                    Administration Dashboard
                  </Typography>

                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ mt: 0.75 }}
                  >
                    Monitor platform performance and
                    management activity within your
                    authorized access.
                  </Typography>
                </Box>
              </Stack>

              <Button
                variant="outlined"
                startIcon={<RefreshOutlined />}
                disabled={!canRefresh}
                onClick={refresh}
                sx={{
                  flexShrink: 0,
                  alignSelf: {
                    xs: 'stretch',
                    sm: 'flex-start',
                  },
                  textTransform: 'none',
                  fontWeight: 600,
                }}
              >
                Refresh statistics
              </Button>
            </Stack>

            <Stack
              direction={{ xs: 'column', md: 'row' }}
              spacing={1.5}
              sx={{
                justifyContent: 'space-between',
                alignItems: {
                  xs: 'flex-start',
                  md: 'center',
                },
              }}
            >
              <Stack
                direction="row"
                spacing={1}
                role="status"
                sx={{
                  alignItems: 'center',
                  minWidth: 0,
                }}
              >
                {loading ? (
                  <CircularProgress
                    size={17}
                    aria-hidden="true"
                  />
                ) : ready ? (
                  <CheckCircleOutlined
                    color="success"
                    fontSize="small"
                    aria-hidden="true"
                  />
                ) : (
                  <SecurityOutlined
                    color="action"
                    fontSize="small"
                    aria-hidden="true"
                  />
                )}

                <Typography
                  variant="body2"
                  color={
                    ready
                      ? 'success.main'
                      : 'text.secondary'
                  }
                  sx={{ fontWeight: 600 }}
                >
                  {loading
                    ? 'Verifying dashboard statistics'
                    : ready
                      ? 'Statistics available'
                      : 'Statistics unavailable'}
                </Typography>
              </Stack>

              {lastUpdated && visibleData && (
                <Stack
                  direction="row"
                  spacing={0.75}
                  sx={{ alignItems: 'center' }}
                >
                  <AccessTime
                    fontSize="small"
                    color="action"
                    aria-hidden="true"
                  />

                  <Typography
                    variant="caption"
                    color="text.secondary"
                  >
                    Last updated:{' '}
                    <time dateTime={visibleData.generatedAt}>
                      {lastUpdated}
                    </time>
                  </Typography>
                </Stack>
              )}
            </Stack>
          </Stack>
        </CardContent>
      </Card>

      {loading ? (
        authorized ? (
          <DashboardStatistics
            data={null}
            loading
          />
        ) : (
          <Card
            variant="outlined"
            sx={{ borderRadius: 3 }}
          >
            <CardContent>
              <Stack
                spacing={2}
                role="status"
                sx={{
                  alignItems: 'center',
                  py: 5,
                }}
              >
                <CircularProgress size={32} />

                <Typography color="text.secondary">
                  Verifying your administration access...
                </Typography>
              </Stack>
            </CardContent>
          </Card>
        )
      ) : !user || status === 'unauthenticated' ? (
        <Alert
          severity="info"
          action={
            <Button
              component={RouterLink}
              to="/login"
              color="inherit"
              size="small"
            >
              Sign in
            </Button>
          }
        >
          Sign in to access the administration dashboard.
        </Alert>
      ) : accessStatus === 'error' || status === 'error' ? (
        <Alert
          severity="error"
          action={
            <Button
              color="inherit"
              size="small"
              disabled={!canRefresh}
              onClick={refresh}
            >
              Retry
            </Button>
          }
        >
          Unable to load dashboard statistics.
          Please try again.
        </Alert>
      ) : !authorized || status === 'denied' ? (
        <Alert
          severity="warning"
          action={
            <Button
              component={RouterLink}
              to="/"
              color="inherit"
              size="small"
            >
              Public website
            </Button>
          }
        >
          You do not have permission to view
          these dashboard statistics.
        </Alert>
      ) : visibleData ? (
        <DashboardStatistics data={visibleData} />
      ) : (
        <Alert severity="info">
          Dashboard statistics are currently unavailable.
          Refresh to try again.
        </Alert>
      )}
    </Stack>
  );
}