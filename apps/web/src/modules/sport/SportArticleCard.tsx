import {
  Card,
  CardActionArea,
  CardContent,
  Chip,
  Stack,
  Typography
} from '@mui/material';

import { Link as RouterLink } from 'react-router-dom';
import type { SportArticle } from './sport.types';

type Props = {
  article: SportArticle;
};

export function SportArticleCard({ article }: Props) {
  return (
    <Card
      variant="outlined"
      sx={{ height: '100%', borderRadius: 3 }}
    >
      <CardActionArea
        component={RouterLink}
        to={`/sport/articles/${article.id}`}
        sx={{
          height: '100%',
          display: 'flex',
          alignItems: 'stretch'
        }}
      >
        <CardContent sx={{ p: 3, width: '100%' }}>
          <Stack spacing={2}>
            <Stack
              direction="row"
              sx={{
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 1,
                flexWrap: 'wrap'
              }}
            >
              <Chip
                label={article.sport}
                color="primary"
                variant="outlined"
                size="small"
              />

              <Typography
                variant="caption"
                color="text.secondary"
              >
                {article.date}
              </Typography>
            </Stack>

            <Typography
              variant="h6"
              sx={{ fontWeight: 700 }}
            >
              {article.title}
            </Typography>

            <Typography
              variant="body2"
              color="text.secondary"
            >
              {article.summary}
            </Typography>

            <Typography
              variant="caption"
              color="primary"
              sx={{ fontWeight: 700 }}
            >
              Read article
            </Typography>
          </Stack>
        </CardContent>
      </CardActionArea>
    </Card>
  );
}