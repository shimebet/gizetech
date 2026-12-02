import { useMemo, useState } from 'react';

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
  ArrowForward,
  Celebration,
  LiveTv,
  Movie,
  MusicNote,
  Search
} from '@mui/icons-material';

import { Link as RouterLink } from 'react-router-dom';

import {
  entertainmentCategories,
  entertainmentItems
} from './entertainment.data';

import { EntertainmentCard } from './EntertainmentCard';

import type {
  EntertainmentCategory
} from './entertainment.types';

const categoryIcons = {
  Movies: <Movie />,
  Music: <MusicNote />,
  TV: <LiveTv />,
  Events: <Celebration />
};

export default function EntertainmentPage() {
  const [category, setCategory] =
    useState<'All' | EntertainmentCategory>('All');

  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();

    return entertainmentItems.filter((item) => {
      const categoryMatches =
        category === 'All' ||
        item.category === category;

      const searchMatches =
        !term ||
        `${item.title} ${item.summary} ${item.category}`
          .toLowerCase()
          .includes(term);

      return categoryMatches && searchMatches;
    });
  }, [category, search]);

  const featured = entertainmentItems.filter(
    (item) => item.featured
  );

  const hero = featured[0];

  return (
    <Stack spacing={5}>
      <Box>
        <Stack
          direction="row"
          spacing={2}
          sx={{ alignItems: 'center', mb: 2 }}
        >
          <Movie
            color="primary"
            fontSize="large"
          />

          <Typography
            variant="h4"
            sx={{ fontWeight: 800 }}
          >
            Gize Tech Entertainment
          </Typography>
        </Stack>

        <Typography color="text.secondary">
          Discover stories, music, television and creative events.
        </Typography>
      </Box>

      {hero && (
        <Paper
          component="section"
          sx={{
            p: { xs: 3, md: 5 },
            borderRadius: 4,
            background:
              'linear-gradient(135deg, #312e81 0%, #111827 100%)',
            color: '#fff',
            overflow: 'hidden'
          }}
        >
          <Stack spacing={3}>
            <Chip
              label="Featured Entertainment"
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
                maxWidth: 720,
                fontSize: {
                  xs: '2rem',
                  md: '3rem'
                }
              }}
            >
              {hero.title}
            </Typography>

            <Typography
              sx={{
                maxWidth: 650,
                opacity: 0.9,
                lineHeight: 1.8
              }}
            >
              {hero.summary}
            </Typography>

            <Button
              component={RouterLink}
              to={`/entertainment/${hero.id}`}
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
              Explore featured content
            </Button>
          </Stack>
        </Paper>
      )}

      <Paper
        variant="outlined"
        sx={{ p: 2, borderRadius: 2 }}
      >
        <Typography
          variant="caption"
          color="text.secondary"
        >
          Demonstration content only.
          All listings and events are fictional.
        </Typography>
      </Paper>

      <Box component="section">
        <Typography
          variant="h5"
          sx={{ fontWeight: 800, mb: 3 }}
        >
          Browse Categories
        </Typography>

        <Grid container spacing={2}>
          {(
            ['Movies', 'Music', 'TV', 'Events'] as const
          ).map((item) => (
            <Grid
              key={item}
              size={{ xs: 6, md: 3 }}
            >
              <Paper
                variant="outlined"
                onClick={() => setCategory(item)}
                role="button"
                tabIndex={0}
                onKeyDown={(event) => {
                  if (
                    event.key === 'Enter' ||
                    event.key === ' '
                  ) {
                    event.preventDefault();
                    setCategory(item);
                  }
                }}
                sx={{
                  p: 3,
                  borderRadius: 3,
                  cursor: 'pointer',
                  textAlign: 'center',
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
                  {categoryIcons[item]}

                  <Typography sx={{ fontWeight: 700 }}>
                    {item}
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
          Featured Picks
        </Typography>

        <Grid container spacing={3}>
          {featured.map((item) => (
            <Grid
              key={item.id}
              size={{ xs: 12, md: 6, lg: 4 }}
            >
              <EntertainmentCard item={item} />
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
            Explore Entertainment
          </Typography>

          <TextField
            fullWidth
            label="Search entertainment"
            placeholder="Search movies, music, TV or events"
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

          <Stack
            direction="row"
            sx={{ gap: 1, flexWrap: 'wrap' }}
          >
            {entertainmentCategories.map((item) => (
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

          <Grid container spacing={3}>
            {filtered.map((item) => (
              <Grid
                key={item.id}
                size={{ xs: 12, md: 6, lg: 4 }}
              >
                <EntertainmentCard item={item} />
              </Grid>
            ))}
          </Grid>

          {filtered.length === 0 && (
            <Typography color="text.secondary">
              No entertainment content matches your search.
            </Typography>
          )}

          <Typography
            variant="caption"
            color="text.secondary"
          >
            Showing {filtered.length} demonstration items.
          </Typography>
        </Stack>
      </Box>
    </Stack>
  );
}