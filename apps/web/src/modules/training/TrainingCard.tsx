import {
  Box,
  Card,
  CardActionArea,
  CardContent,
  Chip,
  Stack,
  Typography
} from '@mui/material';

import {
  ArrowForward,
  BusinessCenter,
  Campaign,
  Code,
  Computer,
  Work
} from '@mui/icons-material';

import { Link as RouterLink } from 'react-router-dom';

import type {
  TrainingCategory,
  TrainingCourse
} from './training.types';

type Props = {
  course: TrainingCourse;
};

const categoryColors: Record<
  TrainingCategory,
  string
> = {
  Technology: '#4338ca',
  Business: '#047857',
  'Digital Skills': '#0369a1',
  Marketing: '#be185d',
  Career: '#b45309'
};

function CategoryIcon({
  category
}: {
  category: TrainingCategory;
}) {
  switch (category) {
    case 'Technology':
      return <Code sx={{ fontSize: 38 }} />;
    case 'Business':
      return <BusinessCenter sx={{ fontSize: 38 }} />;
    case 'Digital Skills':
      return <Computer sx={{ fontSize: 38 }} />;
    case 'Marketing':
      return <Campaign sx={{ fontSize: 38 }} />;
    case 'Career':
      return <Work sx={{ fontSize: 38 }} />;
  }
}

export function TrainingCard({ course }: Props) {
  const color = categoryColors[course.category];

  return (
    <Card
      variant="outlined"
      sx={{
        height: '100%',
        borderRadius: 3,
        overflow: 'hidden',
        transition:
          'transform 180ms ease, box-shadow 180ms ease',
        '&:hover': {
          transform: 'translateY(-3px)',
          boxShadow: 4
        }
      }}
    >
      <CardActionArea
        component={RouterLink}
        to={`/training/${course.id}`}
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'stretch',
          height: '100%'
        }}
      >
        <Box
          sx={{
            minHeight: 110,
            background:
              `linear-gradient(135deg, ${color}, #111827)`,
            color: '#fff',
            p: 3,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}
        >
          <CategoryIcon category={course.category} />

          {course.featured && (
            <Chip
              label="Featured"
              size="small"
              sx={{
                bgcolor: '#fff',
                color: '#111827',
                fontWeight: 700
              }}
            />
          )}
        </Box>

        <CardContent
          sx={{
            p: 3,
            flexGrow: 1,
            width: '100%'
          }}
        >
          <Stack spacing={2}>
            <Stack
              direction="row"
              sx={{
                gap: 1,
                flexWrap: 'wrap'
              }}
            >
              <Chip
                label={course.category}
                size="small"
                variant="outlined"
              />

              <Chip
                label={course.level}
                size="small"
              />

              <Chip
                label={course.status}
                size="small"
                color={
                  course.status === 'Demo'
                    ? 'success'
                    : 'default'
                }
              />
            </Stack>

            <Typography
              variant="h6"
              sx={{ fontWeight: 800 }}
            >
              {course.title}
            </Typography>

            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ lineHeight: 1.7 }}
            >
              {course.summary}
            </Typography>

            <Typography
              variant="caption"
              color="text.secondary"
            >
              Duration: {course.duration}
            </Typography>

            <Stack
              direction="row"
              spacing={1}
              sx={{
                alignItems: 'center',
                color: 'primary.main',
                pt: 1
              }}
            >
              <Typography
                variant="body2"
                sx={{ fontWeight: 700 }}
              >
                View course details
              </Typography>

              <ArrowForward fontSize="small" />
            </Stack>
          </Stack>
        </CardContent>
      </CardActionArea>
    </Card>
  );
}