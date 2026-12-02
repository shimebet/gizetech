import { useMemo, useState } from 'react';

import {
  Box,
  Button,
  Chip,
  Grid,
  InputAdornment,
  Paper,
  Stack,
  TextField,
  Typography
} from '@mui/material';

import {
  School,
  Search,
  ArrowForward,
  MenuBookOutlined,
  PeopleOutlined
} from '@mui/icons-material';

import { Link as RouterLink } from 'react-router-dom';

import {
  trainingCategories,
  trainingCourses,
  trainingLevels
} from './training.data';

import { TrainingCard } from './TrainingCard';

import type {
  TrainingCategory,
  TrainingLevel
} from './training.types';

export default function TrainingPage() {
  const [category, setCategory] =
    useState<'All' | TrainingCategory>('All');

  const [level, setLevel] =
    useState<'All' | TrainingLevel>('All');

  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();

    return trainingCourses.filter((course) => {
      const categoryMatches =
        category === 'All' ||
        course.category === category;

      const levelMatches =
        level === 'All' ||
        course.level === level;

      const searchMatches =
        !term ||
        `${course.title} ${course.summary} ${course.category}`
          .toLowerCase()
          .includes(term);

      return (
        categoryMatches &&
        levelMatches &&
        searchMatches
      );
    });
  }, [category, level, search]);

  const featured = trainingCourses.filter(
    (course) => course.featured
  );

  const hero = featured[0];

  const totalCourses = trainingCourses.length;

  const beginnerCourses = trainingCourses.filter(
    (course) => course.level === 'Beginner'
  ).length;

  return (
    <Stack spacing={5}>
      <Box>
        <Stack
          direction="row"
          spacing={2}
          sx={{ alignItems: 'center', mb: 2 }}
        >
          <School
            color="primary"
            fontSize="large"
          />

          <Typography
            variant="h4"
            sx={{ fontWeight: 800 }}
          >
            Gize Tech Training
          </Typography>
        </Stack>

        <Typography color="text.secondary">
          Explore practical training programs and
          future digital learning opportunities.
        </Typography>
      </Box>

      <Paper
        variant="outlined"
        sx={{
          p: 2,
          borderRadius: 2
        }}
      >
        <Typography
          variant="body2"
          color="text.secondary"
        >
          Demonstration training catalog only.
          Enrollment, lessons, assessments, payments
          and certificates are not yet available.
        </Typography>
      </Paper>

      {hero && (
        <Paper
          component="section"
          sx={{
            p: { xs: 3, md: 5 },
            borderRadius: 4,
            background:
              'linear-gradient(135deg, #312e81 0%, #111827 100%)',
            color: '#fff'
          }}
        >
          <Stack spacing={3}>
            <Chip
              label="Featured Training Experience"
              sx={{
                alignSelf: 'flex-start',
                bgcolor: '#fff',
                color: '#111827',
                fontWeight: 700
              }}
            />

            <Typography
              variant="h3"
              sx={{
                fontWeight: 800,
                maxWidth: 760,
                fontSize: {
                  xs: '2rem',
                  md: '3rem'
                }
              }}
            >
              Learn New Skills with Gize Tech
            </Typography>

            <Typography
              sx={{
                maxWidth: 680,
                lineHeight: 1.8,
                opacity: 0.9
              }}
            >
              Discover practical training programs in
              technology, business, digital skills,
              marketing and career development.
            </Typography>

            <Typography
              variant="subtitle1"
              sx={{ fontWeight: 700 }}
            >
              Featured: {hero.title}
            </Typography>

            <Button
              component={RouterLink}
              to={`/training/${hero.id}`}
              variant="contained"
              endIcon={<ArrowForward />}
              sx={{
                alignSelf: 'flex-start',
                bgcolor: '#fff',
                color: '#111827',
                '&:hover': {
                  bgcolor: '#e5e7eb'
                }
              }}
            >
              Explore Featured Course
            </Button>
          </Stack>
        </Paper>
      )}

      <Box component="section">
        <Typography
          variant="h5"
          sx={{ fontWeight: 800, mb: 3 }}
        >
          Training Overview
        </Typography>

        <Grid container spacing={2}>
          {[
            {
              label: 'Available Course Previews',
              value: totalCourses,
              icon: <MenuBookOutlined color="primary" />
            },
            {
              label: 'Training Categories',
              value: trainingCategories.length - 1,
              icon: <School color="primary" />
            },
            {
              label: 'Beginner Courses',
              value: beginnerCourses,
              icon: <PeopleOutlined color="primary" />
            }
          ].map((stat) => (
            <Grid
              key={stat.label}
              size={{ xs: 12, sm: 4 }}
            >
              <Paper
                variant="outlined"
                sx={{
                  p: 3,
                  borderRadius: 3,
                  height: '100%'
                }}
              >
                <Stack spacing={1}>
                  {stat.icon}

                  <Typography
                    variant="h4"
                    sx={{ fontWeight: 800 }}
                  >
                    {stat.value}
                  </Typography>

                  <Typography
                    variant="body2"
                    color="text.secondary"
                  >
                    {stat.label}
                  </Typography>
                </Stack>
              </Paper>
            </Grid>
          ))}
        </Grid>
      </Box>

      <Box component="section">
        <Typography
          variant="h5"
          sx={{ fontWeight: 800, mb: 3 }}
        >
          Browse Training Categories
        </Typography>

        <Grid container spacing={2}>
          {trainingCategories
            .filter((item) => item !== 'All')
            .map((item) => {
              const count = trainingCourses.filter(
                (course) => course.category === item
              ).length;

              return (
                <Grid
                  key={item}
                  size={{ xs: 6, sm: 4, md: 2.4 }}
                >
                  <Paper
                    component="button"
                    type="button"
                    onClick={() => setCategory(item)}
                    aria-pressed={category === item}
                    variant="outlined"
                    sx={{
                      width: '100%',
                      height: '100%',
                      p: 2,
                      borderRadius: 3,
                      cursor: 'pointer',
                      textAlign: 'center',
                      font: 'inherit',
                      color: 'text.primary',
                      borderColor:
                        category === item
                          ? 'primary.main'
                          : 'divider',
                      bgcolor:
                        category === item
                          ? 'action.selected'
                          : 'background.paper',
                      '&:hover': {
                        bgcolor: 'action.hover'
                      }
                    }}
                  >
                    <Stack
                      spacing={1}
                      sx={{ alignItems: 'center' }}
                    >
                      <School color="primary" />

                      <Typography
                        variant="body2"
                        sx={{ fontWeight: 700 }}
                      >
                        {item}
                      </Typography>

                      <Typography
                        variant="caption"
                        color="text.secondary"
                      >
                        {count} courses
                      </Typography>
                    </Stack>
                  </Paper>
                </Grid>
              );
            })}
        </Grid>
      </Box>

      <Box component="section">
        <Typography
          variant="h5"
          sx={{ fontWeight: 800, mb: 3 }}
        >
          Featured Courses
        </Typography>

        <Grid container spacing={3}>
          {featured.map((course) => (
            <Grid
              key={course.id}
              size={{ xs: 12, md: 6, lg: 4 }}
            >
              <TrainingCard course={course} />
            </Grid>
          ))}
        </Grid>
      </Box>

      <Box component="section">
        <Stack spacing={3}>
          <Typography
            variant="h5"
            sx={{ fontWeight: 800 }}
          >
            Explore All Courses
          </Typography>

          <TextField
            fullWidth
            label="Search training courses"
            placeholder="Search courses or topics"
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

          <Typography
            variant="subtitle2"
            sx={{ fontWeight: 700 }}
          >
            Categories
          </Typography>

          <Stack
            direction="row"
            sx={{
              gap: 1,
              flexWrap: 'wrap'
            }}
          >
            {trainingCategories.map((item) => (
              <Chip
                key={item}
                label={item}
                clickable
                color={
                  category === item
                    ? 'primary'
                    : 'default'
                }
                variant={
                  category === item
                    ? 'filled'
                    : 'outlined'
                }
                onClick={() => setCategory(item)}
              />
            ))}
          </Stack>

          <Typography
            variant="subtitle2"
            sx={{ fontWeight: 700 }}
          >
            Difficulty Level
          </Typography>

          <Stack
            direction="row"
            sx={{
              gap: 1,
              flexWrap: 'wrap'
            }}
          >
            {trainingLevels.map((item) => (
              <Chip
                key={item}
                label={item}
                clickable
                color={
                  level === item
                    ? 'primary'
                    : 'default'
                }
                variant={
                  level === item
                    ? 'filled'
                    : 'outlined'
                }
                onClick={() => setLevel(item)}
              />
            ))}
          </Stack>

          <Grid container spacing={3}>
            {filtered.map((course) => (
              <Grid
                key={course.id}
                size={{ xs: 12, md: 6, lg: 4 }}
              >
                <TrainingCard course={course} />
              </Grid>
            ))}
          </Grid>

          {filtered.length === 0 && (
            <Typography color="text.secondary">
              No training courses match your filters.
            </Typography>
          )}

          <Typography
            variant="caption"
            color="text.secondary"
          >
            Showing {filtered.length} demonstration courses.
          </Typography>
        </Stack>
      </Box>
    </Stack>
  );
}