import {
  Box, Card, CardActionArea, CardContent,
  Chip, Typography, Stack
} from '@mui/material';
import { ArrowForward } from '@mui/icons-material';
import { Link as RouterLink } from 'react-router-dom';
import type { Article } from './news.types';

type FeaturedNewsProps = {
  article: Article;
};

export function FeaturedNews({ article }: FeaturedNewsProps) {
  return (
    <Card
      variant="outlined"
      sx={{
        borderRadius: 3,
        overflow: 'hidden',
        bgcolor: '#153b80',
        color: 'white'
      }}
    >
      <CardActionArea
        component={RouterLink}
        to={`/news/${article.id}`}
        sx={{
          p: { xs: 2, md: 4 },
          color: 'inherit',
          '&:hover': { bgcolor: 'rgba(255,255,255,0.06)' }
        }}
      >
        <CardContent>
          <Stack
            direction="row"
            sx={{ gap: 1, flexWrap: 'wrap', mb: 3 }}
          >
            <Chip
              label="Featured story"
              size="small"
              sx={{ bgcolor: 'white', color: '#153b80' }}
            />
            <Chip
              label={article.category}
              size="small"
              sx={{
                color: 'white',
                borderColor: 'rgba(255,255,255,0.6)'
              }}
              variant="outlined"
            />
          </Stack>

          <Typography
            variant="h4"
            sx={{ fontWeight: 800, maxWidth: 760, mb: 2 }}
          >
            {article.title}
          </Typography>

          <Typography
            sx={{ opacity: 0.9, maxWidth: 700, mb: 3 }}
          >
            {article.summary}
          </Typography>

          <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
            <Typography variant="body2">
              Read story
            </Typography>
            <ArrowForward fontSize="small" />
          </Box>
        </CardContent>
      </CardActionArea>
    </Card>
  );
}