import {
  Box,
  Button,
  Chip,
  Divider,
  Paper,
  Stack,
  Typography
} from '@mui/material';

import {
  ArrowBack,
  CalendarMonth,
  AccessTime
} from '@mui/icons-material';

import {
  Link as RouterLink,
  useParams
} from 'react-router-dom';

import { matches } from './sport.data';

export default function MatchDetailPage() {
  const { id } = useParams();

  const match = matches.find(
    (item) => String(item.id) === String(id)
  );

  if (!match) {
    return (
      <Stack spacing={3}>
        <Typography
          variant="h4"
          sx={{ fontWeight: 700 }}
        >
          Match not found
        </Typography>

        <Typography color="text.secondary">
          The requested match does not exist.
        </Typography>

        <Button
          component={RouterLink}
          to="/sport"
          startIcon={<ArrowBack />}
          sx={{ alignSelf: 'flex-start' }}
        >
          Back to Sport
        </Button>
      </Stack>
    );
  }

  const finished = match.status === 'finished';

  const hasScore =
    match.homeScore !== undefined &&
    match.awayScore !== undefined;

  return (
    <Stack spacing={4}>
      <Button
        component={RouterLink}
        to="/sport"
        startIcon={<ArrowBack />}
        sx={{ alignSelf: 'flex-start' }}
      >
        Back to Sport
      </Button>

      <Paper
        variant="outlined"
        sx={{
          p: { xs: 3, md: 5 },
          borderRadius: 3
        }}
      >
        <Stack
          spacing={3}
          sx={{ alignItems: 'center' }}
        >
          <Typography color="text.secondary">
            {match.competition}
          </Typography>

          <Chip
            label={
              finished
                ? 'Full time'
                : match.status === 'live'
                  ? 'Live'
                  : 'Scheduled'
            }
            color={
              match.status === 'live'
                ? 'error'
                : finished
                  ? 'default'
                  : 'primary'
            }
            variant="outlined"
          />

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: 'minmax(0, 1fr) auto minmax(0, 1fr)',
              gap: { xs: 1, md: 5 },
              alignItems: 'center',
              width: '100%'
            }}
          >
            <Typography
              variant="h6"
              sx={{
                fontWeight: 700,
                textAlign: 'center',
                overflowWrap: 'anywhere',
                fontSize: {
                  xs: '0.95rem',
                  md: '1.25rem'
                }
              }}
            >
              {match.homeTeam}
            </Typography>

            <Typography
              variant="h4"
              sx={{
                fontWeight: 800,
                whiteSpace: 'nowrap',
                fontSize: {
                  xs: '1.5rem',
                  md: '2.125rem'
                }
              }}
            >
              {finished && hasScore
                ? `${match.homeScore} - ${match.awayScore}`
                : 'VS'}
            </Typography>

            <Typography
              variant="h6"
              sx={{
                fontWeight: 700,
                textAlign: 'center',
                overflowWrap: 'anywhere',
                fontSize: {
                  xs: '0.95rem',
                  md: '1.25rem'
                }
              }}
            >
              {match.awayTeam}
            </Typography>
          </Box>

          <Divider flexItem />

          <Stack
            direction="row"
            sx={{
              gap: 3,
              flexWrap: 'wrap',
              justifyContent: 'center'
            }}
          >
            <Stack
              direction="row"
              spacing={1}
              sx={{ alignItems: 'center' }}
            >
              <CalendarMonth
                fontSize="small"
                color="action"
              />

              <Typography variant="body2">
                {match.date}
              </Typography>
            </Stack>

            <Stack
              direction="row"
              spacing={1}
              sx={{ alignItems: 'center' }}
            >
              <AccessTime
                fontSize="small"
                color="action"
              />

              <Typography variant="body2">
                {match.time}
              </Typography>
            </Stack>
          </Stack>
        </Stack>
      </Paper>

      <Paper
        variant="outlined"
        sx={{ p: 3, borderRadius: 3 }}
      >
        <Typography
          variant="h6"
          sx={{ fontWeight: 700, mb: 2 }}
        >
          Match Information
        </Typography>

        <Stack spacing={1}>
          <Typography color="text.secondary">
            Sport: {match.sport}
          </Typography>

          <Typography color="text.secondary">
            Competition: {match.competition}
          </Typography>

          <Typography color="text.secondary">
            Status: {match.status}
          </Typography>
        </Stack>
      </Paper>

      <Typography
        variant="caption"
        color="text.secondary"
      >
        Demonstration data only. This is not a
        real or live match.
      </Typography>
    </Stack>
  );
}