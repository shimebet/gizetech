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
  CalendarMonth,
  Celebration,
  LiveTv,
  Movie,
  MusicNote,
  PersonOutlined
} from '@mui/icons-material';

import {
  Link as RouterLink,
  useParams
} from 'react-router-dom';

import {
  entertainmentItems
} from './entertainment.data';

import {
  EntertainmentCard
} from './EntertainmentCard';

const categoryIcons = {
  Movies: <Movie sx={{ fontSize: 48 }} />,
  Music: <MusicNote sx={{ fontSize: 48 }} />,
  TV: <LiveTv sx={{ fontSize: 48 }} />,
  Events: <Celebration sx={{ fontSize: 48 }} />
};

export default function EntertainmentDetailPage() {
  const { id } = useParams();

  const item = entertainmentItems.find(
    (entry) => String(entry.id) === String(id)
  );

  if (!item) {
    return (
      <Stack spacing={3}>
        <Typography
          variant="h4"
          sx={{ fontWeight: 700 }}
        >
          Entertainment item not found
        </Typography>

        <Typography color="text.secondary">
          The requested content is unavailable.
        </Typography>

        <Button
          component={RouterLink}
          to="/entertainment"
          startIcon={<ArrowBack />}
          sx={{ alignSelf: 'flex-start' }}
        >
          Back to Entertainment
        </Button>
      </Stack>
    );
  }

  const related = entertainmentItems
    .filter(
      (entry) =>
        entry.id !== item.id &&
        entry.category === item.category
    )
    .slice(0, 3);

  return (
    <Stack spacing={4}>
      <Button
        component={RouterLink}
        to="/entertainment"
        startIcon={<ArrowBack />}
        sx={{ alignSelf: 'flex-start' }}
      >
        Back to Entertainment
      </Button>

      <Paper
        sx={{
          p: { xs: 3, md: 5 },
          borderRadius: 4,
          background:
            'linear-gradient(135deg, #312e81 0%, #111827 100%)',
          color: '#fff'
        }}
      >
        <Stack spacing={3}>
          {categoryIcons[item.category]}

          <Chip
            label={item.category}
            sx={{
              alignSelf: 'flex-start',
              bgcolor: '#fff',
              color: '#111827'
            }}
          />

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
            {item.title}
          </Typography>

          <Typography
            sx={{
              maxWidth: 750,
              lineHeight: 1.8,
              opacity: 0.9
            }}
          >
            {item.summary}
          </Typography>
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
        <Stack spacing={3}>
          <Stack
            direction="row"
            sx={{ gap: 3, flexWrap: 'wrap' }}
          >
            <Stack
              direction="row"
              spacing={1}
              sx={{ alignItems: 'center' }}
            >
              <PersonOutlined fontSize="small" />

              <Typography variant="body2">
                {item.creator ?? 'Gize Tech Editorial'}
              </Typography>
            </Stack>

            <Stack
              direction="row"
              spacing={1}
              sx={{ alignItems: 'center' }}
            >
              <CalendarMonth fontSize="small" />

              <Typography variant="body2">
                {item.date}
              </Typography>
            </Stack>

            {item.duration && (
              <Typography variant="body2">
                {item.duration}
              </Typography>
            )}
          </Stack>

          <Divider />

          <Stack spacing={3}>
            {item.description.map(
              (paragraph, index) => (
                <Typography
                  key={index}
                  variant="body1"
                  sx={{
                    lineHeight: 1.9,
                    fontSize: '1.05rem'
                  }}
                >
                  {paragraph}
                </Typography>
              )
            )}
          </Stack>
        </Stack>
      </Paper>

      {related.length > 0 && (
        <Box component="section">
          <Typography
            variant="h5"
            sx={{ fontWeight: 800, mb: 3 }}
          >
            Related Entertainment
          </Typography>

          <Grid container spacing={3}>
            {related.map((entry) => (
              <Grid
                key={entry.id}
                size={{ xs: 12, md: 6, lg: 4 }}
              >
                <EntertainmentCard item={entry} />
              </Grid>
            ))}
          </Grid>
        </Box>
      )}

      <Typography
        variant="caption"
        color="text.secondary"
      >
        Fictional demonstration content.
        No real media playback or event booking is provided.
      </Typography>
    </Stack>
  );
}