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
  CheckCircleOutlined,
  MenuBookOutlined,
  AccessTimeOutlined,
  PersonOutlineOutlined
} from '@mui/icons-material';

import {
  Link as RouterLink,
  useParams
} from 'react-router-dom';

import {
  trainingCourses
} from './training.data';

import { TrainingCard } from './TrainingCard';

export default function TrainingDetailPage() {
  const { id } = useParams();

  const course = trainingCourses.find(
    (item) => String(item.id) === String(id)
  );

  if (!course) {
    return (
      <Stack spacing={3}>
        <Typography
          variant="h4"
          sx={{ fontWeight: 700 }}
        >
          Course not found
        </Typography>

        <Typography color="text.secondary">
          The requested training course is unavailable.
        </Typography>

        <Button
          component={RouterLink}
          to="/training"
          startIcon={<ArrowBack />}
          sx={{ alignSelf: 'flex-start' }}
        >
          Back to Training
        </Button>
      </Stack>
    );
  }

  const related = trainingCourses
    .filter(
      (item) =>
        item.id !== course.id &&
        item.category === course.category
    )
    .slice(0, 3);

  return (
    <Stack spacing={4}>
      <Button
        component={RouterLink}
        to="/training"
        startIcon={<ArrowBack />}
        sx={{ alignSelf: 'flex-start' }}
      >
        Back to Training
      </Button>

      <Paper
        sx={{
          p: { xs: 3, md: 5 },
          borderRadius: 4,
          background:
            'linear-gradient(135deg, #312e81 0%, #111827 100%)',
          color: '#fff'
        }}
      >
        <Stack spacing={3}>
          <Stack
            direction="row"
            sx={{
              gap: 1,
              flexWrap: 'wrap'
            }}
          >
            <Chip
              label={course.category}
              sx={{
                bgcolor: '#fff',
                color: '#111827'
              }}
            />

            <Chip
              label={course.level}
              sx={{
                bgcolor: '#e0e7ff',
                color: '#312e81'
              }}
            />

            <Chip
              label={course.status}
              sx={{
                bgcolor: '#d1fae5',
                color: '#064e3b'
              }}
            />
          </Stack>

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
            {course.title}
          </Typography>

          <Typography
            sx={{
              maxWidth: 750,
              lineHeight: 1.8,
              opacity: 0.9
            }}
          >
            {course.summary}
          </Typography>

          <Stack
            direction="row"
            sx={{
              gap: 3,
              flexWrap: 'wrap'
            }}
          >
            <Stack
              direction="row"
              spacing={1}
              sx={{ alignItems: 'center' }}
            >
              <AccessTimeOutlined />
              <Typography>
                {course.duration}
              </Typography>
            </Stack>

            <Stack
              direction="row"
              spacing={1}
              sx={{ alignItems: 'center' }}
            >
              <PersonOutlineOutlined />
              <Typography>
                {course.instructor}
              </Typography>
            </Stack>
          </Stack>
        </Stack>
      </Paper>

      <Paper
        component="article"
        variant="outlined"
        sx={{
          p: { xs: 3, md: 5 },
          borderRadius: 3
        }}
      >
        <Stack spacing={4}>
          <Box>
            <Typography
              variant="h5"
              sx={{ fontWeight: 800, mb: 2 }}
            >
              About This Course
            </Typography>

            <Stack spacing={2}>
              {course.description.map(
                (paragraph, index) => (
                  <Typography
                    key={index}
                    sx={{ lineHeight: 1.9 }}
                  >
                    {paragraph}
                  </Typography>
                )
              )}
            </Stack>
          </Box>

          <Divider />

          <Box>
            <Typography
              variant="h5"
              sx={{ fontWeight: 800, mb: 2 }}
            >
              Learning Outcomes
            </Typography>

            <Stack spacing={2}>
              {course.outcomes.map((outcome) => (
                <Stack
                  key={outcome}
                  direction="row"
                  spacing={2}
                  sx={{ alignItems: 'flex-start' }}
                >
                  <CheckCircleOutlined
                    color="primary"
                    fontSize="small"
                  />

                  <Typography>{outcome}</Typography>
                </Stack>
              ))}
            </Stack>
          </Box>

          <Divider />

          <Box>
            <Typography
              variant="h5"
              sx={{ fontWeight: 800, mb: 2 }}
            >
              Curriculum Preview
            </Typography>

            <Stack spacing={2}>
              {course.curriculum.map(
                (lesson, index) => (
                  <Stack
                    key={lesson}
                    direction="row"
                    spacing={2}
                    sx={{ alignItems: 'center' }}
                  >
                    <MenuBookOutlined color="primary" />

                    <Paper
                      variant="outlined"
                      sx={{
                        flexGrow: 1,
                        p: 2,
                        borderRadius: 2
                      }}
                    >
                      <Typography
                        variant="body2"
                        color="text.secondary"
                      >
                        Module {index + 1}
                      </Typography>

                      <Typography sx={{ fontWeight: 700 }}>
                        {lesson}
                      </Typography>
                    </Paper>
                  </Stack>
                )
              )}
            </Stack>
          </Box>

          <Paper
            variant="outlined"
            sx={{
              p: 3,
              borderRadius: 2
            }}
          >
            <Typography
              sx={{ fontWeight: 700, mb: 1 }}
            >
              Training Experience Overview
            </Typography>

            <Typography
              variant="body2"
              color="text.secondary"
            >
              Current course status: {course.status}.
              Online enrollment, lessons, assessments
              and certificates are not yet available.
            </Typography>
          </Paper>
        </Stack>
      </Paper>

      {related.length > 0 && (
        <Box component="section">
          <Typography
            variant="h5"
            sx={{ fontWeight: 800, mb: 3 }}
          >
            Related Courses
          </Typography>

          <Grid container spacing={3}>
            {related.map((item) => (
              <Grid
                key={item.id}
                size={{ xs: 12, md: 6, lg: 4 }}
              >
                <TrainingCard course={item} />
              </Grid>
            ))}
          </Grid>
        </Box>
      )}
    </Stack>
  );
}