import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Typography
} from '@mui/material';

import { matches } from './sport.data';

type Standing = {
  team: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  points: number;
};

function createStanding(team: string): Standing {
  return {
    team,
    played: 0,
    won: 0,
    drawn: 0,
    lost: 0,
    goalsFor: 0,
    goalsAgainst: 0,
    points: 0
  };
}

function calculateStandings(): Standing[] {
  const league = matches.filter(
    (match) =>
      match.sport === 'Football' &&
      match.competition === 'Demo Football League'
  );

  const table = new Map<string, Standing>();

  for (const match of league) {
    if (!table.has(match.homeTeam)) {
      table.set(
        match.homeTeam,
        createStanding(match.homeTeam)
      );
    }

    if (!table.has(match.awayTeam)) {
      table.set(
        match.awayTeam,
        createStanding(match.awayTeam)
      );
    }

    if (
      match.status !== 'finished' ||
      match.homeScore === undefined ||
      match.awayScore === undefined
    ) {
      continue;
    }

    const home = table.get(match.homeTeam)!;
    const away = table.get(match.awayTeam)!;

    home.played += 1;
    away.played += 1;

    home.goalsFor += match.homeScore;
    home.goalsAgainst += match.awayScore;

    away.goalsFor += match.awayScore;
    away.goalsAgainst += match.homeScore;

    if (match.homeScore > match.awayScore) {
      home.won += 1;
      away.lost += 1;
      home.points += 3;
    } else if (match.homeScore < match.awayScore) {
      away.won += 1;
      home.lost += 1;
      away.points += 3;
    } else {
      home.drawn += 1;
      away.drawn += 1;
      home.points += 1;
      away.points += 1;
    }
  }

  return [...table.values()].sort((a, b) => {
    const pointsDifference = b.points - a.points;

    if (pointsDifference !== 0) {
      return pointsDifference;
    }

    const goalDifferenceA =
      a.goalsFor - a.goalsAgainst;

    const goalDifferenceB =
      b.goalsFor - b.goalsAgainst;

    if (goalDifferenceA !== goalDifferenceB) {
      return goalDifferenceB - goalDifferenceA;
    }

    const goalsDifference =
      b.goalsFor - a.goalsFor;

    if (goalsDifference !== 0) {
      return goalsDifference;
    }

    return a.team.localeCompare(b.team);
  });
}

export function StandingsTable() {
  const standings = calculateStandings();

  return (
    <TableContainer
      component={Paper}
      variant="outlined"
      sx={{
        borderRadius: 3,
        overflowX: 'auto'
      }}
    >
      <Table
        size="small"
        aria-label="Demo football league standings"
      >
        <TableHead>
          <TableRow>
            <TableCell>#</TableCell>
            <TableCell>Team</TableCell>
            <TableCell align="right">P</TableCell>
            <TableCell align="right">W</TableCell>
            <TableCell align="right">D</TableCell>
            <TableCell align="right">L</TableCell>
            <TableCell align="right">GD</TableCell>
            <TableCell align="right">Pts</TableCell>
          </TableRow>
        </TableHead>

        <TableBody>
          {standings.map((row, index) => (
            <TableRow key={row.team}>
              <TableCell>
                {index + 1}
              </TableCell>

              <TableCell>
                <Typography
                  variant="body2"
                  sx={{
                    fontWeight: 600,
                    whiteSpace: 'nowrap'
                  }}
                >
                  {row.team}
                </Typography>
              </TableCell>

              <TableCell align="right">
                {row.played}
              </TableCell>

              <TableCell align="right">
                {row.won}
              </TableCell>

              <TableCell align="right">
                {row.drawn}
              </TableCell>

              <TableCell align="right">
                {row.lost}
              </TableCell>

              <TableCell align="right">
                {row.goalsFor - row.goalsAgainst}
              </TableCell>

              <TableCell align="right">
                <Typography sx={{ fontWeight: 700 }}>
                  {row.points}
                </Typography>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}