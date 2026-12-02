import { useMemo, useState } from 'react';

import {
  Box,
  Chip,
  Grid,
  InputAdornment,
  Stack,
  TextField,
  Typography
} from '@mui/material';

import { Search } from '@mui/icons-material';

import { sportArticles, sportCategories } from './sport.data';
import { SportArticleCard } from './SportArticleCard';
import type { SportCategory } from './sport.types';

export function SportArticles() {
  const [search, setSearch] = useState('');

  const [category, setCategory] =
    useState<'All' | SportCategory>('All');

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();

    return sportArticles.filter((article) => {
      const categoryMatches =
        category === 'All' || article.sport === category;

      const searchMatches =
        !term ||
        `${article.title} ${article.summary} ${article.sport}`
          .toLowerCase()
          .includes(term);

      return categoryMatches && searchMatches;
    });
  }, [search, category]);

  return (
    <Box component="section">
      <Stack spacing={3}>
        <Box>
          <Typography
            variant="h5"
            sx={{ fontWeight: 700, mb: 1 }}
          >
            Sports Headlines
          </Typography>

          <Typography color="text.secondary">
            Browse sports articles and insights.
          </Typography>
        </Box>

        <TextField
          fullWidth
          label="Search sports articles"
          placeholder="Search headlines or topics"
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
          {sportCategories.map((item) => (
            <Chip
              key={item}
              label={item}
              clickable
              color={
                category === item ? 'primary' : 'default'
              }
              variant={
                category === item ? 'filled' : 'outlined'
              }
              onClick={() => setCategory(item)}
            />
          ))}
        </Stack>

        <Grid container spacing={3}>
          {filtered.map((article) => (
            <Grid
              key={article.id}
              size={{ xs: 12, md: 6, lg: 4 }}
            >
              <SportArticleCard article={article} />
            </Grid>
          ))}
        </Grid>

        {filtered.length === 0 && (
          <Typography color="text.secondary">
            No sports articles match your search.
          </Typography>
        )}

        <Typography
          variant="caption"
          color="text.secondary"
        >
          Showing {filtered.length} demonstration articles.
          These are not live news reports.
        </Typography>
      </Stack>
    </Box>
  );
}