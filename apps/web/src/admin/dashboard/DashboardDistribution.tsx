import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { useTheme } from '@mui/material/styles';

export type DashboardDistributionTone =
  | 'primary'
  | 'secondary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info'
  | 'neutral';

export interface DashboardDistributionItem {
  readonly id: string;
  readonly label: string;
  readonly value: number;
  readonly tone: DashboardDistributionTone;
}

export interface DashboardDistributionProps {
  readonly title: string;
  readonly description?: string;
  readonly items?: readonly DashboardDistributionItem[];
  readonly variant?: 'donut' | 'bars';
  readonly totalLabel?: string;
  readonly emptyMessage?: string;
  readonly loading?: boolean;
}

const numberFormatter = new Intl.NumberFormat('en-US', {
  maximumFractionDigits: 0,
});

const percentageFormatter = new Intl.NumberFormat('en-US', {
  style: 'percent',
  maximumFractionDigits: 1,
});

const validTones: ReadonlySet<string> = new Set([
  'primary',
  'secondary',
  'success',
  'warning',
  'error',
  'info',
  'neutral',
]);

function validateItems(
  items: readonly DashboardDistributionItem[] | undefined,
): number | null {
  if (!Array.isArray(items) || items.length === 0) {
    return null;
  }

  const ids = new Set<string>();
  let total = 0;

  for (const item of items) {
    if (
      !item ||
      typeof item.id !== 'string' ||
      item.id.trim().length === 0 ||
      ids.has(item.id) ||
      typeof item.label !== 'string' ||
      item.label.trim().length === 0 ||
      !Number.isSafeInteger(item.value) ||
      item.value < 0 ||
      !validTones.has(item.tone)
    ) {
      return null;
    }

    ids.add(item.id);
    total += item.value;

    if (!Number.isSafeInteger(total)) {
      return null;
    }
  }

  return total;
}

export function DashboardDistribution({
  title,
  description,
  items,
  variant = 'donut',
  totalLabel = 'Total',
  emptyMessage = 'No records available.',
  loading = false,
}: DashboardDistributionProps) {
  const theme = useTheme();

  const total = loading ? null : validateItems(items);

  const chartItems =
    !loading && total !== null && items
      ? items.map((item) => ({
          ...item,
          ratio: total > 0 ? item.value / total : 0,
          color:
            item.tone === 'neutral'
              ? theme.palette.text.secondary
              : theme.palette[item.tone].main,
        }))
      : [];

  const positiveItems = chartItems.filter(
    (item) => item.value > 0,
  );

  const gradientSegments =
    total !== null && total > 0
      ? positiveItems.map((item, index) => {
          const precedingValue = positiveItems
            .slice(0, index)
            .reduce(
              (sum, previous) => sum + previous.value,
              0,
            );

          const start = (precedingValue / total) * 100;

          const end =
            index === positiveItems.length - 1
              ? 100
              : ((precedingValue + item.value) / total) * 100;

          return `${item.color} ${start}% ${end}%`;
        })
      : [];

  const gradient =
    total !== null &&
    total > 0 &&
    gradientSegments.length > 0
      ? `conic-gradient(${gradientSegments.join(', ')})`
      : theme.palette.action.hover;

  return (
    <Card
      component="section"
      aria-label={title}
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
        <Stack spacing={2.5}>
          <Box>
            <Typography
              component="h3"
              variant="h6"
              sx={{
                fontWeight: 700,
                overflowWrap: 'anywhere',
              }}
            >
              {title}
            </Typography>

            {description && (
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ mt: 0.5 }}
              >
                {description}
              </Typography>
            )}
          </Box>

          {loading ? (
            <Stack
              spacing={2}
              role="status"
              aria-label="Loading distribution"
            >
              <Skeleton
                variant="rounded"
                height={160}
                aria-hidden="true"
              />
              <Skeleton width="85%" aria-hidden="true" />
              <Skeleton width="65%" aria-hidden="true" />
              <Skeleton width="75%" aria-hidden="true" />
            </Stack>
          ) : total === null ? (
            <Box
              role="status"
              sx={{
                py: 5,
                px: 2,
                textAlign: 'center',
                bgcolor: 'action.hover',
                borderRadius: 2,
              }}
            >
              <Typography
                color="text.secondary"
                variant="body2"
              >
                Statistics unavailable.
              </Typography>
            </Box>
          ) : (
            <Stack
              spacing={3}
              sx={{
                flexDirection:
                  variant === 'donut'
                    ? { xs: 'column', md: 'row' }
                    : 'column',
                alignItems:
                  variant === 'donut'
                    ? 'center'
                    : 'stretch',
                gap: 2,
              }}
              useFlexGap
            >
              {variant === 'donut' && (
                <Box
                  sx={{
                    position: 'relative',
                    width: {
                      xs: 160,
                      sm: 180,
                    },
                    aspectRatio: '1 / 1',
                    flexShrink: 0,
                    borderRadius: '50%',
                    background: gradient,
                    display: 'grid',
                    placeItems: 'center',
                  }}
                >
                  <Box
                    sx={{
                      position: 'absolute',
                      inset: '14%',
                      bgcolor: 'background.paper',
                      borderRadius: '50%',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      textAlign: 'center',
                      p: 1,
                      minWidth: 0,
                    }}
                  >
                    <Typography
                      component="p"
                      sx={{
                        fontSize:
                          total >= 1000000
                            ? '0.85rem'
                            : '1.65rem',
                        fontWeight: 700,
                        lineHeight: 1.2,
                        fontVariantNumeric: 'tabular-nums',
                        overflowWrap: 'anywhere',
                        maxWidth: '100%',
                      }}
                    >
                      {numberFormatter.format(total)}
                    </Typography>

                    <Typography
                      component="p"
                      variant="caption"
                      color="text.secondary"
                    >
                      {totalLabel}
                    </Typography>
                  </Box>
                </Box>
              )}

              <Stack
                component="ul"
                spacing={1.75}
                sx={{
                  flex: 1,
                  width: '100%',
                  minWidth: 0,
                  listStyle: 'none',
                  m: 0,
                  p: 0,
                }}
              >
                {variant === 'bars' && (
                  <Box
                    component="li"
                    sx={{
                      pb: 1,
                      borderBottom: 1,
                      borderColor: 'divider',
                    }}
                  >
                    <Stack
                      direction="row"
                      spacing={1}
                      sx={{
                        justifyContent: 'space-between',
                        alignItems: 'center',
                      }}
                    >
                      <Typography
                        variant="body2"
                        color="text.secondary"
                      >
                        {totalLabel}
                      </Typography>

                      <Typography
                        sx={{
                          fontWeight: 700,
                          fontVariantNumeric: 'tabular-nums',
                          overflowWrap: 'anywhere',
                        }}
                      >
                        {numberFormatter.format(total)}
                      </Typography>
                    </Stack>
                  </Box>
                )}

                {chartItems.map((item) => (
                  <Box component="li" key={item.id}>
                    <Stack spacing={0.75}>
                      <Stack
                        direction="row"
                        spacing={1}
                        sx={{
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          flexWrap: 'wrap',
                        }}
                        useFlexGap
                      >
                        <Stack
                          direction="row"
                          spacing={1}
                          sx={{
                            alignItems: 'center',
                            minWidth: 0,
                            flex: 1,
                          }}
                        >
                          <Box
                            aria-hidden="true"
                            sx={{
                              width: 10,
                              height: 10,
                              borderRadius: '50%',
                              bgcolor: item.color,
                              flexShrink: 0,
                            }}
                          />

                          <Typography
                            variant="body2"
                            sx={{
                              overflowWrap: 'anywhere',
                            }}
                          >
                            {item.label}
                          </Typography>
                        </Stack>

                        <Stack
                          direction="row"
                          spacing={1}
                          sx={{
                            alignItems: 'center',
                            flexWrap: 'wrap',
                            justifyContent: 'flex-end',
                          }}
                          useFlexGap
                        >
                          <Typography
                            variant="body2"
                            sx={{
                              fontWeight: 700,
                              fontVariantNumeric: 'tabular-nums',
                              overflowWrap: 'anywhere',
                            }}
                          >
                            {numberFormatter.format(item.value)}
                          </Typography>

                          <Typography
                            variant="caption"
                            color="text.secondary"
                            sx={{
                              minWidth: 42,
                              textAlign: 'right',
                              fontVariantNumeric: 'tabular-nums',
                            }}
                          >
                            {percentageFormatter.format(item.ratio)}
                          </Typography>
                        </Stack>
                      </Stack>

                      {variant === 'bars' && (
                        <Box
                          aria-hidden="true"
                          sx={{
                            height: 8,
                            bgcolor: 'action.hover',
                            borderRadius: 10,
                            overflow: 'hidden',
                          }}
                        >
                          <Box
                            sx={{
                              width: `${item.ratio * 100}%`,
                              height: '100%',
                              bgcolor: item.color,
                              borderRadius: 10,
                            }}
                          />
                        </Box>
                      )}
                    </Stack>
                  </Box>
                ))}

                {total === 0 && (
                  <Box
                    component="li"
                    sx={{
                      p: 1.5,
                      bgcolor: 'action.hover',
                      borderRadius: 2,
                    }}
                  >
                    <Typography
                      variant="body2"
                      color="text.secondary"
                    >
                      {emptyMessage}
                    </Typography>
                  </Box>
                )}
              </Stack>
            </Stack>
          )}
        </Stack>
      </CardContent>
    </Card>
  );
}