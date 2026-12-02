import { useMemo, useState } from 'react';
import { FeaturedNews } from './FeaturedNews';
import {
  categories, filterArticles
} from './news.data';
import { NewsCard } from './NewsCard';
import {
  Box, Typography, Grid,
  TextField, Chip, Stack,
  Paper, InputAdornment, Pagination
} from '@mui/material';
import { Search } from '@mui/icons-material';


export function NewsPage() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [pageNumber, setPageNumber] = useState(1);
  const pageSize = 3;

  const filtered = useMemo(() => {
    return filterArticles(search, category);
  }, [search, category]);

  const featuredArticle = filtered[0];
  const remainingArticles = filtered.slice(1);
  const pageCount = Math.ceil(remainingArticles.length / pageSize);
  const visibleArticles = remainingArticles.slice(
    (pageNumber - 1) * pageSize,
    pageNumber * pageSize
  );

  return (
    <Stack spacing={4}>
      <Box>
        <Typography variant="h4" sx={{ fontWeight: 800 }} gutterBottom>
          Gize Tech News
        </Typography>
        <Typography color="text.secondary">
          Explore technology, business, education and community stories.
        </Typography>
      </Box>

      <TextField
        fullWidth
        label="Search articles"
        value={search}
        onChange={(event) => {
          setSearch(event.target.value);
          setPageNumber(1);
        }}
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

      <Stack direction="row" sx={{ gap: 1, flexWrap: "wrap" }}>
        {categories.map((item) => (
          <Chip
            key={item}
            label={item}
            clickable
            color={category === item ? 'primary' : 'default'}
            variant={category === item ? 'filled' : 'outlined'}
            onClick={() => {
              setCategory(item);
              setPageNumber(1);
            }}
          />
        ))}
      </Stack>

      {featuredArticle && (
        <FeaturedNews article={featuredArticle} />
      )}

      {remainingArticles.length > 0 && (
        <Box>
          <Typography
            variant="h5"
            sx={{ fontWeight: 700, mb: 3 }}
          >
            More stories
          </Typography>

          <Grid container spacing={3}>
            {visibleArticles.map((article) => (
              <Grid key={article.id} size={{ xs: 12, md: 6 }}>
                <NewsCard article={article} />
              </Grid>
            ))}
          </Grid>
        </Box>
      )}

      {pageCount > 1 && (
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            py: 2
          }}
        >
          <Pagination
            count={pageCount}
            page={pageNumber}
            color="primary"
            onChange={(_, value) => setPageNumber(value)}
            showFirstButton
            showLastButton
          />
        </Box>
      )}

      {filtered.length === 0 && (
        <Paper variant="outlined" sx={{ p: 4, textAlign: 'center' }}>
          <Typography>No matching articles found.</Typography>
        </Paper>
      )}

      <Typography variant="caption" color="text.secondary">
        Demonstration articles only. Live publishing is not yet connected.
      </Typography>
    </Stack>
  );
}

export { NewsDetailPage } from './ArticleDetail';
