import { useMemo, useState } from 'react';
import {
  Box, Typography, Grid, Chip,
  Stack, Paper, Divider
} from '@mui/material';
import { SportsSoccer } from '@mui/icons-material';
import { matches, sportCategories } from './sport.data';
import { MatchCard } from './MatchCard';
import { StandingsTable } from './StandingsTable';
import { SportArticles } from './SportArticles';
import type { SportCategory } from './sport.types';

export default function SportPage() {
  const [category, setCategory] =
    useState<'All' | SportCategory>('All');

  const filteredMatches = useMemo(
    () => matches.filter(
      (match) => category === 'All' || match.sport === category
    ),
    [category]
  );

  const finished = filteredMatches.filter(
    (match) => match.status === 'finished'
  );

  const upcoming = filteredMatches.filter(
    (match) => match.status === 'scheduled'
  );

  return (
    <Stack spacing={4}>
      <Box>
        <Stack direction="row" sx={{ alignItems: 'center', gap: 2, mb: 2 }}>
          <SportsSoccer color="primary" fontSize="large" />
          <Typography variant="h4" sx={{ fontWeight: 800 }}>
            Gize Tech Sport
          </Typography>
        </Stack>

        <Typography color="text.secondary">
          Explore sports news, match results and upcoming fixtures.
        </Typography>
      </Box>

      <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
        <Typography variant="caption" color="text.secondary">
          Demonstration data only. Scores and fixtures are fictional,
          not live sports information.
        </Typography>
      </Paper>

      <Stack direction="row" sx={{ gap: 1, flexWrap: 'wrap' }}>
        {sportCategories.map((item) => (
          <Chip
            key={item}
            label={item}
            clickable
            color={category === item ? 'primary' : 'default'}
            variant={category === item ? 'filled' : 'outlined'}
            onClick={() => setCategory(item)}
          />
        ))}
      </Stack>

      <Box component="section">
        <Typography
          variant="h5"
          sx={{ fontWeight: 700, mb: 3 }}
        >
          Match Results
        </Typography>

        <Grid container spacing={3}>
          {finished.map((match) => (
            <Grid key={match.id} size={{ xs: 12, md: 6 }}>
              <MatchCard match={match} />
            </Grid>
          ))}
        </Grid>

        {finished.length === 0 && (
          <Typography color="text.secondary">
            No results available for this category.
          </Typography>
        )}
      </Box>

      <Divider />

      <Box component="section">
        <Typography
          variant="h5"
          sx={{ fontWeight: 700, mb: 3 }}
        >
          Upcoming Fixtures
        </Typography>

        <Grid container spacing={3}>
          {upcoming.map((match) => (
            <Grid key={match.id} size={{ xs: 12, md: 6 }}>
              <MatchCard match={match} />
            </Grid>
          ))}
        </Grid>

        {upcoming.length === 0 && (
          <Typography color="text.secondary">
            No upcoming fixtures for this category.
          </Typography>
        )}
      </Box>

      <Divider />

      <Box component="section">
        <Typography
          variant="h5"
          sx={{ fontWeight: 700, mb: 3 }}
        >
          Football League Standings
        </Typography>

        <StandingsTable />
      </Box>

      <Divider />

      <SportArticles /></Stack>
  );
}