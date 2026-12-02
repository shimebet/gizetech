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
  AccessTime,
  CalendarMonth,
  PersonOutlined
} from '@mui/icons-material';

import {
  Link as RouterLink,
  useParams
} from 'react-router-dom';

import { sportArticles } from './sport.data';
import { SportArticleCard } from './SportArticleCard';

export default function SportArticlePage() {
  const { id } = useParams();

  const article = sportArticles.find(
    (item) => String(item.id) === String(id)
  );

  if (!article) {
    return (
      <Stack spacing={3}>
        <Typography
          variant="h4"
          sx={{ fontWeight: 700 }}
        >
          Article not found
        </Typography>

        <Typography color="text.secondary">
          The requested sports article is unavailable.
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

  const related = sportArticles
    .filter(
      (item) =>
        item.id !== article.id &&
        item.sport === article.sport
    )
    .slice(0, 3);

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
        component="article"
        variant="outlined"
        sx={{
          p: { xs: 3, md: 5 },
          borderRadius: 3
        }}
      >
        <Stack spacing={3}>
          <Box>
            <Chip
              label={article.sport}
              color="primary"
              size="small"
              sx={{ mb: 2 }}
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
              {article.title}
            </Typography>
          </Box>

          <Typography
            variant="h6"
            color="text.secondary"
          >
            {article.summary}
          </Typography>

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
                {article.author ?? 'Gize Tech Editorial'}
              </Typography>
            </Stack>

            <Stack
              direction="row"
              spacing={1}
              sx={{ alignItems: 'center' }}
            >
              <CalendarMonth fontSize="small" />
              <Typography variant="body2">
                {article.date}
              </Typography>
            </Stack>

            <Stack
              direction="row"
              spacing={1}
              sx={{ alignItems: 'center' }}
            >
              <AccessTime fontSize="small" />
              <Typography variant="body2">
                {article.readingMinutes ?? 2} min read
              </Typography>
            </Stack>
          </Stack>

          <Divider />

          <Stack spacing={3}>
            {(article.content ?? [article.summary]).map(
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
            sx={{ fontWeight: 700, mb: 3 }}
          >
            Related Articles
          </Typography>

          <Grid container spacing={3}>
            {related.map((item) => (
              <Grid
                key={item.id}
                size={{ xs: 12, md: 6, lg: 4 }}
              >
                <SportArticleCard article={item} />
              </Grid>
            ))}
          </Grid>
        </Box>
      )}

      <Typography
        variant="caption"
        color="text.secondary"
      >
        Demonstration editorial content.
        This article is not a real news report.
      </Typography>
    </Stack>
  );
}