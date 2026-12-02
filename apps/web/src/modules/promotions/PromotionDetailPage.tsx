import {
  Box,
  Button,
  Chip,
  Divider,
  Grid,
  Paper,
  Stack,
  Typography
} from '@mui/material';

import {
  ArrowBack,
  CheckCircleOutlined,
  EventOutlined,
  InfoOutlined,
  ScheduleOutlined
} from '@mui/icons-material';

import {
  Link as RouterLink,
  useParams
} from 'react-router-dom';

import {
  formatPromotionDate,
  getPromotionStatus,
  promotionCampaigns
} from './promotions.data';

import { PromotionCard } from './PromotionCard';

export default function PromotionDetailPage() {
  const { id } = useParams();

  const campaign = promotionCampaigns.find(
    (item) => String(item.id) === String(id)
  );

  if (!campaign) {
    return (
      <Stack spacing={3}>
        <Typography
          variant="h4"
          sx={{ fontWeight: 800 }}
        >
          Campaign not found
        </Typography>

        <Typography color="text.secondary">
          The requested promotional campaign is unavailable.
        </Typography>

        <Button
          component={RouterLink}
          to="/promotions"
          startIcon={<ArrowBack />}
          sx={{ alignSelf: 'flex-start' }}
        >
          Back to Promotions
        </Button>
      </Stack>
    );
  }

  const status = getPromotionStatus(campaign);

  const related = promotionCampaigns
    .filter(
      (item) =>
        item.id !== campaign.id &&
        item.category === campaign.category
    )
    .slice(0, 3);

  return (
    <Stack spacing={4}>
      <Button
        component={RouterLink}
        to="/promotions"
        startIcon={<ArrowBack />}
        sx={{ alignSelf: 'flex-start' }}
      >
        Back to Promotions
      </Button>

      <Paper
        sx={{
          p: { xs: 3, md: 5 },
          borderRadius: 4,
          background:
            'linear-gradient(135deg, #6d28d9, #111827)',
          color: '#fff'
        }}
      >
        <Stack spacing={3}>
          <Stack
            direction="row"
            sx={{ gap: 1, flexWrap: 'wrap' }}
          >
            <Chip
              label={campaign.category}
              sx={{
                bgcolor: '#fff',
                color: '#111827'
              }}
            />

            <Chip
              label={status}
              sx={{
                bgcolor: '#e0e7ff',
                color: '#312e81'
              }}
            />
          </Stack>

          <Typography
            variant="h3"
            component="h1"
            sx={{
              fontWeight: 800,
              fontSize: {
                xs: '2rem',
                md: '3rem'
              }
            }}
          >
            {campaign.title}
          </Typography>

          <Typography
            sx={{
              maxWidth: 750,
              lineHeight: 1.8,
              opacity: 0.9
            }}
          >
            {campaign.summary}
          </Typography>

          <Stack
            direction="row"
            spacing={1}
            sx={{ alignItems: 'center' }}
          >
            <EventOutlined />

            <Typography>
              {formatPromotionDate(campaign.startDate)}
              {' - '}
              {formatPromotionDate(campaign.endDate)}
            </Typography>
          </Stack>
        </Stack>
      </Paper>

      <Paper
        component="article"
        variant="outlined"
        sx={{
          p: { xs: 3, md: 5 },
          borderRadius: 3
        }}
      >
        <Stack spacing={4}>
          <Box>
            <Typography
              variant="h5"
              sx={{ fontWeight: 800, mb: 2 }}
            >
              About This Campaign
            </Typography>

            <Stack spacing={2}>
              {campaign.description.map(
                (paragraph, index) => (
                  <Typography
                    key={index}
                    sx={{ lineHeight: 1.9 }}
                  >
                    {paragraph}
                  </Typography>
                )
              )}
            </Stack>
          </Box>

          <Divider />

          <Box>
            <Typography
              variant="h5"
              sx={{ fontWeight: 800, mb: 2 }}
            >
              Campaign Highlights
            </Typography>

            <Stack spacing={2}>
              {campaign.highlights.map((highlight) => (
                <Stack
                  key={highlight}
                  direction="row"
                  spacing={2}
                  sx={{ alignItems: 'flex-start' }}
                >
                  <CheckCircleOutlined
                    color="primary"
                    fontSize="small"
                  />

                  <Typography>{highlight}</Typography>
                </Stack>
              ))}
            </Stack>
          </Box>

          <Divider />

          <Box>
            <Typography
              variant="h5"
              sx={{ fontWeight: 800, mb: 2 }}
            >
              Terms and Availability
            </Typography>

            <Stack spacing={2}>
              {campaign.terms.map((term) => (
                <Stack
                  key={term}
                  direction="row"
                  spacing={2}
                  sx={{ alignItems: 'flex-start' }}
                >
                  <InfoOutlined
                    color="action"
                    fontSize="small"
                  />

                  <Typography>{term}</Typography>
                </Stack>
              ))}
            </Stack>
          </Box>

          <Paper
            variant="outlined"
            sx={{
              p: 3,
              borderRadius: 3
            }}
          >
            <Stack spacing={2}>
              <Stack
                direction="row"
                spacing={1}
                sx={{ alignItems: 'center' }}
              >
                <ScheduleOutlined color="primary" />

                <Typography
                  variant="h6"
                  sx={{ fontWeight: 800 }}
                >
                  Campaign Availability Overview
                </Typography>
              </Stack>

              <Chip
                label={status}
                color={
                  status === 'Active'
                    ? 'success'
                    : status === 'Upcoming'
                      ? 'info'
                      : 'default'
                }
                sx={{ alignSelf: 'flex-start' }}
              />

              <Typography>
                {status === 'Active'
                  ? 'This demonstration campaign is within its scheduled date range.'
                  : status === 'Upcoming'
                    ? 'This demonstration campaign has not yet reached its start date.'
                    : 'This demonstration campaign has passed its scheduled end date.'}
              </Typography>

              <Divider />

              <Typography
                variant="body2"
                color="text.secondary"
              >
                This is demonstration content only.
                No redemption, payment, discount,
                enrollment or commercial benefit is available.
              </Typography>
            </Stack>
          </Paper>
        </Stack>
      </Paper>

      {related.length > 0 && (
        <Box component="section">
          <Typography
            variant="h5"
            sx={{ fontWeight: 800, mb: 3 }}
          >
            Related Promotions
          </Typography>

          <Grid container spacing={3}>
            {related.map((item) => (
              <Grid
                key={item.id}
                size={{ xs: 12, md: 6, lg: 4 }}
              >
                <PromotionCard campaign={item} />
              </Grid>
            ))}
          </Grid>
        </Box>
      )}
    </Stack>
  );
}