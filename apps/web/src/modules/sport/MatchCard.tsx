import {
  Card, CardContent, Typography,
  Chip, Box, Stack
} from '@mui/material';
import type { SportMatch } from './sport.types';
import { Link as RouterLink } from 'react-router-dom';

type MatchCardProps = {
  match: SportMatch;
};

export function MatchCard({ match }: MatchCardProps) {
  const finished = match.status === 'finished';

  return (
    <Card
      component={RouterLink}
      to={`/sport/match/${match.id}`}
      variant="outlined"
      sx={{
        display: 'block',
        textDecoration: 'none',
        color: 'inherit',
        height: '100%',
        borderRadius: 3,
        transition: 'box-shadow 0.2s',
        '&:hover': {
          boxShadow: 4
        },
        '&:focus-visible': {
          outline: '3px solid',
          outlineColor: 'primary.main',
          outlineOffset: 2
        }
      }}
    >
      <CardContent sx={{ p: 3 }}>
        <Stack
          direction="row"
          sx={{
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 1,
            mb: 3
          }}
        >
          <Typography variant="caption" color="text.secondary">
            {match.competition}
          </Typography>

          <Chip
            label={finished ? 'Full time' : 'Upcoming'}
            size="small"
            color={finished ? 'default' : 'primary'}
            variant="outlined"
          />
        </Stack>

        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            gap: 2,
            alignItems: 'center'
          }}
        >
          <Box sx={{ flex: 1 }}>
            <Typography sx={{ fontWeight: 700 }}>
              {match.homeTeam}
            </Typography>
            <Typography sx={{ fontWeight: 700, mt: 2 }}>
              {match.awayTeam}
            </Typography>
          </Box>

          <Box sx={{ textAlign: 'right' }}>
            {finished ? (
              <>
                <Typography variant="h6" sx={{ fontWeight: 800 }}>
                  {match.homeScore}
                </Typography>
                <Typography variant="h6" sx={{ fontWeight: 800 }}>
                  {match.awayScore}
                </Typography>
              </>
            ) : (
              <Typography color="primary" sx={{ fontWeight: 700 }}>
                {match.time}
              </Typography>
            )}
          </Box>
        </Box>

        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ display: 'block', mt: 3 }}
        >
          {match.date} | {match.sport}
        </Typography>
      </CardContent>
    </Card>
  );
}