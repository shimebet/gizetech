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
  AccountBalance,
  AccountBalanceWallet,
  ArrowForward,
  BusinessCenter,
  School,
  WaterDrop
} from '@mui/icons-material';

import { Link as RouterLink } from 'react-router-dom';

import type {
  DigitalService,
  ServiceCategory
} from './digital-services.types';

type Props = {
  service: DigitalService;
};

const categoryColors: Record<
  ServiceCategory,
  string
> = {
  Government: '#1d4ed8',
  Finance: '#047857',
  Business: '#7c3aed',
  Education: '#b45309',
  Utilities: '#0369a1'
};

function ServiceIcon({
  category
}: {
  category: ServiceCategory;
}) {
  switch (category) {
    case 'Government':
      return <AccountBalance sx={{ fontSize: 38 }} />;
    case 'Finance':
      return <AccountBalanceWallet sx={{ fontSize: 38 }} />;
    case 'Business':
      return <BusinessCenter sx={{ fontSize: 38 }} />;
    case 'Education':
      return <School sx={{ fontSize: 38 }} />;
    case 'Utilities':
      return <WaterDrop sx={{ fontSize: 38 }} />;
  }
}

export function ServiceCard({ service }: Props) {
  const color = categoryColors[service.category];

  return (
    <Card
      variant="outlined"
      sx={{
        height: '100%',
        borderRadius: 3,
        overflow: 'hidden',
        transition: 'transform 180ms ease, box-shadow 180ms ease',
        '&:hover': {
          transform: 'translateY(-3px)',
          boxShadow: 4
        }
      }}
    >
      <CardActionArea
        component={RouterLink}
        to={`/digital-services/${service.id}`}
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'stretch',
          height: '100%'
        }}
      >
        <Box
          sx={{
            minHeight: 110,
            background: `linear-gradient(135deg, ${color}, #111827)`,
            color: '#fff',
            p: 3,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}
        >
          <ServiceIcon category={service.category} />

          {service.featured && (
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
            flexGrow: 1,
            width: '100%'
          }}
        >
          <Stack spacing={2}>
            <Stack
              direction="row"
              sx={{
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 1,
                flexWrap: 'wrap'
              }}
            >
              <Chip
                label={service.category}
                size="small"
                variant="outlined"
              />

              <Chip
                label={service.status}
                size="small"
                color={
                  service.status === 'Demo'
                    ? 'success'
                    : 'default'
                }
              />
            </Stack>

            <Typography
              variant="h6"
              sx={{ fontWeight: 800 }}
            >
              {service.title}
            </Typography>

            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ lineHeight: 1.7 }}
            >
              {service.summary}
            </Typography>

            <Stack
              direction="row"
              spacing={1}
              sx={{
                alignItems: 'center',
                color: 'primary.main',
                pt: 1
              }}
            >
              <Typography
                variant="body2"
                sx={{ fontWeight: 700 }}
              >
                View service information
              </Typography>

              <ArrowForward fontSize="small" />
            </Stack>
          </Stack>
        </CardContent>
      </CardActionArea>
    </Card>
  );
}