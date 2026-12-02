import type { ReactNode } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { alpha } from '@mui/material/styles';

export type DashboardMetricTone =
  | 'primary'
  | 'secondary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info';

export interface DashboardMetricCardProps {
  readonly label: string;
  readonly value?: number;
  readonly description?: string;
  readonly icon?: ReactNode;
  readonly tone?: DashboardMetricTone;
  readonly loading?: boolean;
}

const numberFormatter = new Intl.NumberFormat('en-US', {
  maximumFractionDigits: 0,
});

export function DashboardMetricCard({
  label,
  value,
  description,
  icon,
  tone = 'primary',
  loading = false,
}: DashboardMetricCardProps) {
  const validValue =
    typeof value === 'number' &&
    Number.isSafeInteger(value) &&
    value >= 0;

  const displayValue = validValue
    ? numberFormatter.format(value)
    : 'Unavailable';

  return (
    <Card
      component="section"
      aria-label={label}
      aria-busy={loading}
      variant="outlined"
      sx={{
        height: '100%',
        minWidth: 0,
        borderRadius: 3,
        borderColor: 'divider',
        bgcolor: 'background.paper',
        boxShadow: 'none',
      }}
    >
      <CardContent
        sx={{
          p: { xs: 2, sm: 2.5 },
          '&:last-child': {
            pb: { xs: 2, sm: 2.5 },
          },
        }}
      >
        <Stack spacing={1.5}>
          <Stack
            direction="row"
            spacing={1.5}
            sx={{
              alignItems: 'flex-start',
              justifyContent: 'space-between',
            }}
          >
            <Typography
              component="h3"
              variant="body2"
              color="text.secondary"
              sx={{
                fontWeight: 600,
                lineHeight: 1.5,
                minWidth: 0,
                overflowWrap: 'anywhere',
              }}
            >
              {label}
            </Typography>

            {icon != null && (
              <Box
                aria-hidden="true"
                sx={(theme) => ({
                  width: 44,
                  height: 44,
                  flexShrink: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: 2.5,
                  color: theme.palette[tone].main,
                  bgcolor: alpha(
                    theme.palette[tone].main,
                    0.10,
                  ),
                  '& .MuiSvgIcon-root': {
                    fontSize: 23,
                  },
                })}
              >
                {icon}
              </Box>
            )}
          </Stack>

          {loading ? (
            <Box role="status" aria-label="Loading metric">
              <Skeleton
                variant="rounded"
                width="55%"
                height={36}
                aria-hidden="true"
              />
            </Box>
          ) : (
            <Typography
              component="p"
              color={validValue ? 'text.primary' : 'text.secondary'}
              sx={{
                fontSize: validValue
                  ? { xs: '1.65rem', sm: '2rem' }
                  : '1rem',
                fontWeight: 700,
                lineHeight: 1.25,
                fontVariantNumeric: 'tabular-nums',
                overflowWrap: 'anywhere',
              }}
            >
              {displayValue}
            </Typography>
          )}

          {description && (
            <Typography
              variant="caption"
              component="p"
              color="text.secondary"
              sx={{
                lineHeight: 1.5,
                overflowWrap: 'anywhere',
              }}
            >
              {description}
            </Typography>
          )}
        </Stack>
      </CardContent>
    </Card>
  );
}