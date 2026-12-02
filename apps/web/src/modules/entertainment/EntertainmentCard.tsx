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
  Celebration,
  LiveTv,
  Movie,
  MusicNote
} from '@mui/icons-material';

import { Link as RouterLink } from 'react-router-dom';

import type {
  EntertainmentCategory,
  EntertainmentItem
} from './entertainment.types';

type Props = {
  item: EntertainmentItem;
};

const categoryColors: Record<
  EntertainmentCategory,
  string
> = {
  Movies: '#4338ca',
  Music: '#be185d',
  TV: '#0369a1',
  Events: '#b45309'
};

function CategoryIcon({
  category
}: {
  category: EntertainmentCategory;
}) {
  switch (category) {
    case 'Movies':
      return <Movie sx={{ fontSize: 38 }} />;
    case 'Music':
      return <MusicNote sx={{ fontSize: 38 }} />;
    case 'TV':
      return <LiveTv sx={{ fontSize: 38 }} />;
    case 'Events':
      return <Celebration sx={{ fontSize: 38 }} />;
  }
}

export function EntertainmentCard({ item }: Props) {
  const color = categoryColors[item.category];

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
        to={`/entertainment/${item.id}`}
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'stretch',
          height: '100%'
        }}
      >
        <Box
          sx={{
            minHeight: 130,
            background: `linear-gradient(135deg, ${color}, #111827)`,
            color: '#fff',
            p: 3,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}
        >
          <CategoryIcon category={item.category} />

          <Stack direction="row" spacing={1}>
            {item.featured && (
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
          </Stack>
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
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 1
              }}
            >
              <Chip
                label={item.category}
                size="small"
                variant="outlined"
                color="primary"
              />

              <Typography
                variant="caption"
                color="text.secondary"
              >
                {item.date}
              </Typography>
            </Stack>

            <Typography
              variant="h6"
              sx={{
                fontWeight: 800,
                lineHeight: 1.35
              }}
            >
              {item.title}
            </Typography>

            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ lineHeight: 1.7 }}
            >
              {item.summary}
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
                Explore content
              </Typography>

              <ArrowForward fontSize="small" />
            </Stack>
          </Stack>
        </CardContent>
      </CardActionArea>
    </Card>
  );
}