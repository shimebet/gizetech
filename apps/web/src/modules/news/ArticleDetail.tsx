import {
  Box, Typography, Paper, Chip, Stack,
  Button, Grid, Divider
} from '@mui/material';
import {
  ArrowBack, CalendarMonth, AccessTime,
  PersonOutlined
} from '@mui/icons-material';
import {
  useParams, Link as RouterLink
} from 'react-router-dom';
import {
  articles, getArticleById
} from './news.data';
import { NewsCard } from './NewsCard';
import type { Article } from './news.types';

function estimateReadingMinutes(content: string): number {
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

function getRelatedArticles(article: Article): Article[] {
  const others = articles.filter(
    (item) => item.id !== article.id
  );

  const sameCategory = others.filter(
    (item) => item.category === article.category
  );

  const differentCategory = others.filter(
    (item) => item.category !== article.category
  );

  return [...sameCategory, ...differentCategory].slice(0, 3);
}

export function NewsDetailPage() {
  const { id } = useParams();
  const article = getArticleById(id ?? '');

  if (!article) {
    return (
      <Stack spacing={3}>
        <Typography variant="h4" sx={{ fontWeight: 700 }}>
          Article not found
        </Typography>
        <Typography color="text.secondary">
          This article may not exist or the address may be incorrect.
        </Typography>
        <Button
          component={RouterLink}
          to="/news"
          startIcon={<ArrowBack />}
          sx={{ alignSelf: 'flex-start' }}
        >
          Back to News
        </Button>
      </Stack>
    );
  }

  const readingMinutes = estimateReadingMinutes(article.content);
  const related = getRelatedArticles(article);

  return (
    <Stack spacing={4}>
      <Button
        component={RouterLink}
        to="/news"
        startIcon={<ArrowBack />}
        sx={{ alignSelf: 'flex-start' }}
      >
        Back to News
      </Button>

      <Paper
        variant="outlined"
        component="article"
        sx={{ p: { xs: 3, md: 6 }, borderRadius: 3 }}
      >
        <Chip
          label={article.category}
          color="primary"
          sx={{ mb: 3 }}
        />

        <Typography
          component="h1"
          variant="h3"
          sx={{
            fontWeight: 800,
            mb: 3,
            fontSize: { xs: '2rem', md: '3rem' }
          }}
        >
          {article.title}
        </Typography>

        <Typography
          variant="h6"
          color="text.secondary"
          sx={{ fontWeight: 400, mb: 4 }}
        >
          {article.summary}
        </Typography>

        <Stack
          direction="row"
          sx={{
            gap: 3,
            flexWrap: 'wrap',
            alignItems: 'center',
            mb: 4
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <CalendarMonth fontSize="small" color="action" />
            <Typography variant="body2" color="text.secondary">
              {article.date}
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <AccessTime fontSize="small" color="action" />
            <Typography variant="body2" color="text.secondary">
              {readingMinutes} min read
            </Typography>
          </Box>

          {article.author && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <PersonOutlined fontSize="small" color="action" />
              <Typography variant="body2" color="text.secondary">
                {article.author.name}
              </Typography>
            </Box>
          )}
        </Stack>

        <Divider sx={{ mb: 4 }} />

        <Box sx={{ maxWidth: 760 }}>
          {article.content
            .split(/\n\s*\n/)
            .filter((paragraph) => paragraph.trim().length > 0)
            .map((paragraph, index) => (
              <Typography
                key={index}
                component="p"
                variant="body1"
                sx={{
                  fontSize: '1.075rem',
                  lineHeight: 1.9,
                  mb: 3
                }}
              >
                {paragraph}
              </Typography>
            ))}
        </Box>

        <Divider sx={{ my: 4 }} />

        <Typography variant="caption" color="text.secondary">
          Demonstration article. This content is not live news.
        </Typography>
      </Paper>

      {related.length > 0 && (
        <Box component="section" aria-label="Related articles">
          <Typography
            variant="h5"
            sx={{ fontWeight: 700, mb: 3 }}
          >
            Related stories
          </Typography>

          <Grid container spacing={3}>
            {related.map((item) => (
              <Grid
                key={item.id}
                size={{ xs: 12, sm: 6, md: 4 }}
              >
                <NewsCard article={item} />
              </Grid>
            ))}
          </Grid>
        </Box>
      )}
    </Stack>
  );
}