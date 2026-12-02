import { useState } from 'react';

import {
  Box,
  Button,
  Chip,
  Grid,
  InputAdornment,
  Paper,
  Stack,
  TextField,
  Typography
} from '@mui/material';

import {
  CampaignOutlined,
  Search,
  ArrowForward,
  EventAvailableOutlined,
  EventBusyOutlined,
  ScheduleOutlined
} from '@mui/icons-material';

import { Link as RouterLink } from 'react-router-dom';

import {
  getPromotionStatus,
  promotionCampaigns,
  promotionCategories
} from './promotions.data';

import { PromotionCard } from './PromotionCard';

import type {
  PromotionCategory,
  PromotionStatus
} from './promotions.types';

const statusFilters:
  Array<'All' | PromotionStatus> = [
    'All',
    'Active',
    'Upcoming',
    'Expired'
  ];

export default function PromotionPage() {
  const [category, setCategory] =
    useState<'All' | PromotionCategory>('All');

  const [status, setStatus] =
    useState<'All' | PromotionStatus>('All');

  const [search, setSearch] = useState('');

  const featured = promotionCampaigns.filter(
    (campaign) => campaign.featured
  );

  const hero = featured[0];

  const promotionStats = {
    total: promotionCampaigns.length,
    active: promotionCampaigns.filter(
      (campaign) => getPromotionStatus(campaign) === 'Active'
    ).length,
    upcoming: promotionCampaigns.filter(
      (campaign) => getPromotionStatus(campaign) === 'Upcoming'
    ).length,
    expired: promotionCampaigns.filter(
      (campaign) => getPromotionStatus(campaign) === 'Expired'
    ).length
  };

  const filtered = (() => {
    const term = search.trim().toLowerCase();

    return promotionCampaigns.filter((campaign) => {
      const categoryMatches =
        category === 'All' ||
        campaign.category === category;

      const statusMatches =
        status === 'All' ||
        getPromotionStatus(campaign) === status;

      const searchMatches =
        !term ||
        `${campaign.title} ${campaign.summary} ${campaign.category}`
          .toLowerCase()
          .includes(term);

      return (
        categoryMatches &&
        statusMatches &&
        searchMatches
      );
    });
  })();

  return (
    <Stack spacing={4}>
      <Box>
        <Stack
          direction="row"
          spacing={2}
          sx={{ alignItems: 'center', mb: 2 }}
        >
          <CampaignOutlined
            color="primary"
            fontSize="large"
          />

          <Typography
            variant="h4"
            sx={{ fontWeight: 800 }}
          >
            Gize Tech Promotions
          </Typography>
        </Stack>

        <Typography color="text.secondary">
          Discover featured campaigns and upcoming
          promotional experiences.
        </Typography>
      </Box>

      <Paper
        variant="outlined"
        sx={{
          p: 2,
          borderRadius: 2
        }}
      >
        <Typography
          variant="body2"
          color="text.secondary"
        >
          Demonstration campaigns only.
          No real discounts, redemptions or commercial
          benefits are available.
        </Typography>
      </Paper>

      {hero && (
        <Paper
          component="section"
          sx={{
            p: { xs: 3, md: 5 },
            borderRadius: 4,
            background:
              'linear-gradient(135deg, #6d28d9 0%, #111827 100%)',
            color: '#fff'
          }}
        >
          <Stack spacing={3}>
            <Chip
              label="Featured Promotion Experience"
              sx={{
                alignSelf: 'flex-start',
                bgcolor: '#fff',
                color: '#111827',
                fontWeight: 700
              }}
            />

            <Typography
              variant="h3"
              sx={{
                fontWeight: 800,
                maxWidth: 760,
                fontSize: {
                  xs: '2rem',
                  md: '3rem'
                }
              }}
            >
              Discover What's Happening at Gize Tech
            </Typography>

            <Typography
              sx={{
                maxWidth: 680,
                lineHeight: 1.8,
                opacity: 0.9
              }}
            >
              Explore featured campaigns, discover new
              opportunities, and stay informed about
              upcoming promotional experiences.
            </Typography>

            <Typography
              variant="subtitle1"
              sx={{ fontWeight: 700 }}
            >
              Featured: {hero.title}
            </Typography>

            <Button
              component={RouterLink}
              to={`/promotions/${hero.id}`}
              variant="contained"
              endIcon={<ArrowForward />}
              sx={{
                alignSelf: 'flex-start',
                bgcolor: '#fff',
                color: '#111827',
                '&:hover': {
                  bgcolor: '#e5e7eb'
                }
              }}
            >
              Explore Featured Campaign
            </Button>

            <Typography
              variant="caption"
              sx={{ opacity: 0.8 }}
            >
              Demonstration content only. No redeemable
              promotional benefits are currently available.
            </Typography>
          </Stack>
        </Paper>
      )}

      <Box component="section">
        <Typography
          variant="h5"
          sx={{ fontWeight: 800, mb: 3 }}
        >
          Promotion Experience Dashboard
        </Typography>

        <Grid container spacing={2}>
          {[
            {
              label: 'Total Campaigns',
              value: promotionStats.total,
              icon: <CampaignOutlined color="primary" />
            },
            {
              label: 'Active Campaigns',
              value: promotionStats.active,
              icon: <EventAvailableOutlined color="success" />
            },
            {
              label: 'Upcoming Campaigns',
              value: promotionStats.upcoming,
              icon: <ScheduleOutlined color="info" />
            },
            {
              label: 'Expired Campaigns',
              value: promotionStats.expired,
              icon: <EventBusyOutlined color="action" />
            }
          ].map((stat) => (
            <Grid
              key={stat.label}
              size={{ xs: 6, md: 3 }}
            >
              <Paper
                variant="outlined"
                sx={{
                  p: 3,
                  borderRadius: 3,
                  height: '100%'
                }}
              >
                <Stack spacing={1}>
                  {stat.icon}

                  <Typography
                    variant="h4"
                    sx={{ fontWeight: 800 }}
                  >
                    {stat.value}
                  </Typography>

                  <Typography
                    variant="body2"
                    color="text.secondary"
                  >
                    {stat.label}
                  </Typography>
                </Stack>
              </Paper>
            </Grid>
          ))}
        </Grid>
      </Box>

      <Box component="section">
        <Typography
          variant="h5"
          sx={{ fontWeight: 800, mb: 3 }}
        >
          Browse Promotion Categories
        </Typography>

        <Grid container spacing={2}>
          {promotionCategories
            .filter((item) => item !== 'All')
            .map((item) => {
              const count = promotionCampaigns.filter(
                (campaign) => campaign.category === item
              ).length;

              return (
                <Grid
                  key={item}
                  size={{ xs: 6, sm: 4, md: 2.4 }}
                >
                  <Paper
                    component="button"
                    type="button"
                    onClick={() => setCategory(item)}
                    aria-pressed={category === item}
                    variant="outlined"
                    sx={{
                      width: '100%',
                      height: '100%',
                      p: 2,
                      borderRadius: 3,
                      cursor: 'pointer',
                      textAlign: 'center',
                      font: 'inherit',
                      color: 'text.primary',
                      borderColor:
                        category === item
                          ? 'primary.main'
                          : 'divider',
                      bgcolor:
                        category === item
                          ? 'action.selected'
                          : 'background.paper',
                      '&:hover': {
                        bgcolor: 'action.hover'
                      }
                    }}
                  >
                    <Stack
                      spacing={1}
                      sx={{ alignItems: 'center' }}
                    >
                      <CampaignOutlined color="primary" />

                      <Typography
                        variant="body2"
                        sx={{ fontWeight: 700 }}
                      >
                        {item}
                      </Typography>

                      <Typography
                        variant="caption"
                        color="text.secondary"
                      >
                        {count} campaigns
                      </Typography>
                    </Stack>
                  </Paper>
                </Grid>
              );
            })}
        </Grid>
      </Box>

      <Box component="section">
        <Typography
          variant="h5"
          sx={{ fontWeight: 800, mb: 3 }}
        >
          Featured Promotions
        </Typography>

        <Grid container spacing={3}>
          {featured.map((campaign) => (
            <Grid
              key={campaign.id}
              size={{ xs: 12, md: 6, lg: 4 }}
            >
              <PromotionCard campaign={campaign} />
            </Grid>
          ))}
        </Grid>
      </Box>

      <Box component="section">
        <Stack spacing={3}>
          <Typography
            variant="h5"
            sx={{ fontWeight: 800 }}
          >
            Explore All Promotions
          </Typography>

          <TextField
            fullWidth
            label="Search promotions"
            placeholder="Search campaigns or topics"
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <Search />
                  </InputAdornment>
                )
              }
            }}
          />

          <Typography
            variant="subtitle2"
            sx={{ fontWeight: 700 }}
          >
            Categories
          </Typography>

          <Stack
            direction="row"
            sx={{ gap: 1, flexWrap: 'wrap' }}
          >
            {promotionCategories.map((item) => (
              <Chip
                key={item}
                label={item}
                clickable
                color={
                  category === item
                    ? 'primary'
                    : 'default'
                }
                variant={
                  category === item
                    ? 'filled'
                    : 'outlined'
                }
                onClick={() => setCategory(item)}
              />
            ))}
          </Stack>

          <Typography
            variant="subtitle2"
            sx={{ fontWeight: 700 }}
          >
            Campaign Status
          </Typography>

          <Stack
            direction="row"
            sx={{ gap: 1, flexWrap: 'wrap' }}
          >
            {statusFilters.map((item) => (
              <Chip
                key={item}
                label={item}
                clickable
                color={
                  status === item
                    ? 'primary'
                    : 'default'
                }
                variant={
                  status === item
                    ? 'filled'
                    : 'outlined'
                }
                onClick={() => setStatus(item)}
              />
            ))}
          </Stack>

          <Grid container spacing={3}>
            {filtered.map((campaign) => (
              <Grid
                key={campaign.id}
                size={{ xs: 12, md: 6, lg: 4 }}
              >
                <PromotionCard campaign={campaign} />
              </Grid>
            ))}
          </Grid>

          {filtered.length === 0 && (
            <Typography color="text.secondary">
              No campaigns match your filters.
            </Typography>
          )}

          <Typography
            variant="caption"
            color="text.secondary"
          >
            Showing {filtered.length} demonstration campaigns.
          </Typography>
        </Stack>
      </Box>
    </Stack>
  );
}