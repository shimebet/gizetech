import {
  Box,
  Card,
  CardActionArea,
  CardContent,
  Chip,
  Stack,
  Typography
} from '@mui/material';

import {
  ArrowForward,
  CampaignOutlined
} from '@mui/icons-material';

import { Link as RouterLink } from 'react-router-dom';

import {
  formatPromotionDate,
  getPromotionStatus
} from './promotions.data';

import type {
  PromotionCampaign
} from './promotions.types';

type Props = {
  campaign: PromotionCampaign;
};

export function PromotionCard({ campaign }: Props) {
  const status = getPromotionStatus(campaign);

  return (
    <Card
      variant="outlined"
      sx={{
        height: '100%',
        borderRadius: 3,
        overflow: 'hidden',
        transition:
          'transform 180ms ease, box-shadow 180ms ease',
        '&:hover': {
          transform: 'translateY(-3px)',
          boxShadow: 4
        }
      }}
    >
      <CardActionArea
        component={RouterLink}
        to={`/promotions/${campaign.id}`}
        sx={{
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'stretch'
        }}
      >
        <Box
          sx={{
            minHeight: 105,
            p: 3,
            color: '#fff',
            background:
              'linear-gradient(135deg, #7c3aed, #111827)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}
        >
          <CampaignOutlined sx={{ fontSize: 38 }} />

          {campaign.featured && (
            <Chip
              label="Featured"
              size="small"
              sx={{
                bgcolor: '#fff',
                color: '#111827',
                fontWeight: 700
              }}
            />
          )}
        </Box>

        <CardContent
          sx={{
            p: 3,
            width: '100%',
            flexGrow: 1
          }}
        >
          <Stack spacing={2}>
            <Stack
              direction="row"
              sx={{ gap: 1, flexWrap: 'wrap' }}
            >
              <Chip
                label={campaign.category}
                size="small"
                variant="outlined"
              />

              <Chip
                label={status}
                size="small"
                color={
                  status === 'Active'
                    ? 'success'
                    : status === 'Upcoming'
                      ? 'info'
                      : 'default'
                }
              />
            </Stack>

            <Typography
              variant="h6"
              sx={{ fontWeight: 800 }}
            >
              {campaign.title}
            </Typography>

            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ lineHeight: 1.7 }}
            >
              {campaign.summary}
            </Typography>

            <Typography
              variant="caption"
              color="text.secondary"
            >
              {formatPromotionDate(campaign.startDate)}
              {' - '}
              {formatPromotionDate(campaign.endDate)}
            </Typography>

            <Stack
              direction="row"
              spacing={1}
              sx={{
                alignItems: 'center',
                color: 'primary.main'
              }}
            >
              <Typography
                variant="body2"
                sx={{ fontWeight: 700 }}
              >
                View campaign details
              </Typography>

              <ArrowForward fontSize="small" />
            </Stack>
          </Stack>
        </CardContent>
      </CardActionArea>
    </Card>
  );
}