import {
  Card, CardActionArea, CardContent,
  Chip, Typography
} from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import type { Article } from './news.types';

type NewsCardProps = {
  article: Article;
};

export function NewsCard({ article }: NewsCardProps) {
  return (
    <Card variant="outlined" sx={{ height: '100%' }}>
      <CardActionArea
        component={RouterLink}
        to={`/news/${article.id}`}
        sx={{ height: '100%' }}
      >
        <CardContent sx={{ p: 3 }}>
          <Chip
            label={article.category}
            size="small"
            color="primary"
            variant="outlined"
            sx={{ mb: 2 }}
          />

          <Typography
            variant="h6"
            sx={{ fontWeight: 700 }}
            gutterBottom
          >
            {article.title}
          </Typography>

          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ mb: 2 }}
          >
            {article.summary}
          </Typography>

          <Typography
            variant="caption"
            color="text.secondary"
          >
            {article.date}
          </Typography>
        </CardContent>
      </CardActionArea>
    </Card>
  );
}