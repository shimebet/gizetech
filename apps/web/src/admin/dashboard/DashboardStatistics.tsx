import type { ReactNode } from 'react';

import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import PeopleOutlined from '@mui/icons-material/PeopleOutlined';
import PersonOutlined from '@mui/icons-material/PersonOutlined';
import SecurityOutlined from '@mui/icons-material/SecurityOutlined';
import KeyOutlined from '@mui/icons-material/KeyOutlined';
import ArticleOutlined from '@mui/icons-material/ArticleOutlined';
import FolderOutlined from '@mui/icons-material/FolderOutlined';
import HistoryOutlined from '@mui/icons-material/HistoryOutlined';
import AccessTime from '@mui/icons-material/AccessTime';
import CheckCircleOutlined from '@mui/icons-material/CheckCircleOutlined';

import { useAdminAccess } from '../useAdminAccess';

import type { DashboardOverview } from '../dashboard.types';

import { DashboardMetricCard } from './DashboardMetricCard';

import type {
  DashboardMetricCardProps,
} from './DashboardMetricCard';

import { DashboardDistribution } from './DashboardDistribution';

export interface DashboardStatisticsProps {
  readonly data: DashboardOverview | null;
  readonly loading?: boolean;
}

interface MetricDefinition extends DashboardMetricCardProps {
  readonly id: string;
}

interface StatisticsSectionProps {
  readonly title: string;
  readonly metrics: readonly MetricDefinition[];
  readonly loading: boolean;
  readonly children?: ReactNode;
}

function StatisticsSection({
  title,
  metrics,
  loading,
  children,
}: StatisticsSectionProps) {
  return (
    <Box component="section" aria-label={title}>
      <Stack spacing={2}>
        <Typography
          component="h2"
          variant="h6"
          sx={{ fontWeight: 700 }}
        >
          {title}
        </Typography>

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: 'minmax(0, 1fr)',
              sm: 'repeat(2, minmax(0, 1fr))',
              lg: 'repeat(3, minmax(0, 1fr))',
              xl: 'repeat(4, minmax(0, 1fr))',
            },
            gap: 2,
          }}
        >
          {metrics.map(({ id, ...metric }) => (
            <DashboardMetricCard
              key={id}
              {...metric}
              loading={loading}
            />
          ))}
        </Box>

        {children}
      </Stack>
    </Box>
  );
}

export function DashboardStatistics({
  data,
  loading = false,
}: DashboardStatisticsProps) {
  const {
    status,
    canAccessAdmin,
    hasPermission,
    hasAllPermissions,
  } = useAdminAccess();

  if (
    status !== 'authorized' ||
    !canAccessAdmin ||
    !hasAllPermissions([
      'admin.access',
      'dashboard.read',
    ])
  ) {
    return null;
  }

  const canReadUsers = hasPermission('users.read');

  const canReadAdministrators = hasAllPermissions([
    'users.read',
    'roles.read',
  ]);

  const canReadRoles = hasPermission('roles.read');

  const canReadPermissions = hasPermission(
    'permissions.read',
  );

  const canReadNews = hasPermission('news.read');

  const canReadAudit = hasPermission('audit.read');

  // Never render previous statistics during a new request.
  const visibleData = loading ? null : data;

  const users = canReadUsers
    ? visibleData?.users
    : undefined;

  const administrators = canReadAdministrators
    ? visibleData?.administrators
    : undefined;

  const roles = canReadRoles
    ? visibleData?.authorization?.roles
    : undefined;

  const permissions = canReadPermissions
    ? visibleData?.authorization?.permissions
    : undefined;

  const news = canReadNews
    ? visibleData?.news
    : undefined;

  const audit = canReadAudit
    ? visibleData?.audit
    : undefined;

  const showUsers =
    canReadUsers && (loading || users !== undefined);

  const showAdministrators =
    canReadAdministrators &&
    (loading || administrators !== undefined);

  const showRoles =
    canReadRoles && (loading || roles !== undefined);

  const showPermissions =
    canReadPermissions &&
    (loading || permissions !== undefined);

  const showNews =
    canReadNews && (loading || news !== undefined);

  const showAudit =
    canReadAudit && (loading || audit !== undefined);

  const userMetrics: readonly MetricDefinition[] = [
    ...(showUsers
      ? [
          {
            id: 'users-total',
            label: 'Total users',
            value: users?.total,
            description: 'Registered user accounts',
            icon: <PeopleOutlined />,
            tone: 'primary' as const,
          },
          {
            id: 'users-active',
            label: 'Active users',
            value: users?.active,
            description: 'Currently active accounts',
            icon: <PersonOutlined />,
            tone: 'success' as const,
          },
        ]
      : []),
    ...(showAdministrators
      ? [
          {
            id: 'administrators-active',
            label: 'Active administrators',
            value: administrators?.activeAdministrators,
            description: 'Active administration accounts',
            icon: <SecurityOutlined />,
            tone: 'secondary' as const,
          },
        ]
      : []),
  ];

  const authorizationMetrics: readonly MetricDefinition[] = [
    ...(showRoles
      ? [
          {
            id: 'authorization-roles',
            label: 'System roles',
            value: roles,
            description: 'Registered authorization roles',
            icon: <SecurityOutlined />,
            tone: 'primary' as const,
          },
        ]
      : []),
    ...(showPermissions
      ? [
          {
            id: 'authorization-permissions',
            label: 'System permissions',
            value: permissions,
            description: 'Registered permission definitions',
            icon: <KeyOutlined />,
            tone: 'secondary' as const,
          },
        ]
      : []),
  ];

  const newsMetrics: readonly MetricDefinition[] = [
    {
      id: 'news-total',
      label: 'News articles',
      value: news?.total,
      description: 'All news articles',
      icon: <ArticleOutlined />,
      tone: 'primary',
    },
    {
      id: 'news-published',
      label: 'Published news',
      value: news?.published,
      description: 'Published articles',
      icon: <CheckCircleOutlined />,
      tone: 'success',
    },
    {
      id: 'news-draft',
      label: 'Draft articles',
      value: news?.draft,
      description: 'Articles in draft status',
      icon: <ArticleOutlined />,
      tone: 'warning',
    },
    {
      id: 'news-categories',
      label: 'News categories',
      value: news?.categories,
      description: 'Registered news categories',
      icon: <FolderOutlined />,
      tone: 'info',
    },
  ];

  const auditMetrics: readonly MetricDefinition[] = [
    {
      id: 'audit-total',
      label: 'Total audit events',
      value: audit?.total,
      description: 'All recorded audit events',
      icon: <HistoryOutlined />,
      tone: 'primary',
    },
    {
      id: 'audit-day',
      label: 'Last 24 hours',
      value: audit?.last24Hours,
      description: 'Audit events in the last 24 hours',
      icon: <AccessTime />,
      tone: 'info',
    },
    {
      id: 'audit-week',
      label: 'Last 7 days',
      value: audit?.last7Days,
      description: 'Audit events in the last seven days',
      icon: <HistoryOutlined />,
      tone: 'secondary',
    },
  ];

  const hasVisibleStatistics =
    userMetrics.length > 0 ||
    authorizationMetrics.length > 0 ||
    showNews ||
    showAudit;

  if (!loading && !data) {
    return (
      <Alert severity="info">
        Dashboard statistics are currently unavailable.
      </Alert>
    );
  }

  if (!hasVisibleStatistics) {
    return (
      <Alert severity="info">
        No statistics are available for your current access.
      </Alert>
    );
  }

  return (
    <Stack spacing={4} aria-busy={loading}>
      {userMetrics.length > 0 && (
        <StatisticsSection
          title="User management"
          metrics={userMetrics}
          loading={loading}
        >
          {showUsers && (
            <DashboardDistribution
              title="User account distribution"
              description="Account status overview"
              totalLabel="Total users"
              emptyMessage="No user accounts recorded."
              variant="donut"
              loading={loading}
              items={
                users
                  ? [
                      {
                        id: 'active',
                        label: 'Active',
                        value: users.active,
                        tone: 'success',
                      },
                      {
                        id: 'inactive',
                        label: 'Inactive',
                        value: users.inactive,
                        tone: 'warning',
                      },
                      {
                        id: 'suspended',
                        label: 'Suspended',
                        value: users.suspended,
                        tone: 'error',
                      },
                    ]
                  : undefined
              }
            />
          )}
        </StatisticsSection>
      )}

      {authorizationMetrics.length > 0 && (
        <StatisticsSection
          title="Roles and permissions"
          metrics={authorizationMetrics}
          loading={loading}
        />
      )}

      {showNews && (
        <StatisticsSection
          title="News management"
          metrics={newsMetrics}
          loading={loading}
        >
          <DashboardDistribution
            title="News publication status"
            description="Content management workflow"
            totalLabel="Total articles"
            emptyMessage="No news articles recorded."
            variant="bars"
            loading={loading}
            items={
              news
                ? [
                    {
                      id: 'draft',
                      label: 'Draft',
                      value: news.draft,
                      tone: 'neutral',
                    },
                    {
                      id: 'review',
                      label: 'In review',
                      value: news.review,
                      tone: 'warning',
                    },
                    {
                      id: 'published',
                      label: 'Published',
                      value: news.published,
                      tone: 'success',
                    },
                    {
                      id: 'archived',
                      label: 'Archived',
                      value: news.archived,
                      tone: 'secondary',
                    },
                  ]
                : undefined
            }
          />
        </StatisticsSection>
      )}

      {showAudit && (
        <StatisticsSection
          title="Audit activity"
          metrics={auditMetrics}
          loading={loading}
        />
      )}
    </Stack>
  );
}