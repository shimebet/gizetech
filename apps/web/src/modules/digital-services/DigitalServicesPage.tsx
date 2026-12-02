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
  AccountBalance,
  AccountBalanceWallet,
  Apps,
  ArrowForward,
  BusinessCenter,
  School,
  Search,
  WaterDrop
} from '@mui/icons-material';

import { Link as RouterLink } from 'react-router-dom';

import {
  digitalServices,
  serviceCategories
} from './digital-services.data';

import { ServiceCard } from './ServiceCard';

import type {
  ServiceCategory
} from './digital-services.types';

const categoryIcons = {
  Government: <AccountBalance />,
  Finance: <AccountBalanceWallet />,
  Business: <BusinessCenter />,
  Education: <School />,
  Utilities: <WaterDrop />
};

const categories = [
  'Government',
  'Finance',
  'Business',
  'Education',
  'Utilities'
] as const;

export default function DigitalServicesPage() {
  const [category, setCategory] =
    useState<'All' | ServiceCategory>('All');

  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();

    return digitalServices.filter((service) => {
      const categoryMatches =
        category === 'All' ||
        service.category === category;

      const searchMatches =
        !term ||
        `${service.title} ${service.summary} ${service.category}`
          .toLowerCase()
          .includes(term);

      return categoryMatches && searchMatches;
    });
  }, [category, search]);

  const featured = digitalServices.filter(
    (service) => service.featured
  );

  const hero = featured[0];

  return (
    <Stack spacing={5}>
      <Box>
        <Stack
          direction="row"
          spacing={2}
          sx={{
            alignItems: 'center',
            mb: 2
          }}
        >
          <Apps color="primary" fontSize="large" />

          <Typography
            variant="h4"
            sx={{ fontWeight: 800 }}
          >
            Gize Tech Digital Services
          </Typography>
        </Stack>

        <Typography color="text.secondary">
          Explore digital services, information resources
          and future online service opportunities.
        </Typography>
      </Box>

      {hero && (
        <Paper
          component="section"
          sx={{
            p: { xs: 3, md: 5 },
            borderRadius: 4,
            background:
              'linear-gradient(135deg, #064e3b 0%, #111827 100%)',
            color: '#fff'
          }}
        >
          <Stack spacing={3}>
            <Chip
              label="Featured Digital Service"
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
                maxWidth: 750,
                fontSize: {
                  xs: '2rem',
                  md: '3rem'
                }
              }}
            >
              {hero.title}
            </Typography>

            <Typography
              sx={{
                maxWidth: 650,
                lineHeight: 1.8,
                opacity: 0.9
              }}
            >
              {hero.summary}
            </Typography>

            <Button
              component={RouterLink}
              to={`/digital-services/${hero.id}`}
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
              Explore service information
            </Button>
          </Stack>
        </Paper>
      )}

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
          Demonstration catalog only. No real payments,
          applications, bookings or account lookups
          are available in this phase.
        </Typography>
      </Paper>

      <Box component="section">
        <Typography
          variant="h5"
          sx={{
            fontWeight: 800,
            mb: 3
          }}
        >
          Browse Service Categories
        </Typography>

        <Grid container spacing={2}>
          {categories.map((item) => {
            const count = digitalServices.filter(
              (service) => service.category === item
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
                    display: 'block',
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
                    {categoryIcons[item]}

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
                      {count} services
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
          sx={{
            fontWeight: 800,
            mb: 3
          }}
        >
          Featured Services
        </Typography>

        <Grid container spacing={3}>
          {featured.map((service) => (
            <Grid
              key={service.id}
              size={{ xs: 12, md: 6, lg: 4 }}
            >
              <ServiceCard service={service} />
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
            Explore All Digital Services
          </Typography>

          <TextField
            fullWidth
            label="Search digital services"
            placeholder="Search services or categories"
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
            sx={{
              gap: 1,
              flexWrap: 'wrap'
            }}
          >
            {serviceCategories.map((item) => (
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

          <Grid container spacing={3}>
            {filtered.map((service) => (
              <Grid
                key={service.id}
                size={{ xs: 12, md: 6, lg: 4 }}
              >
                <ServiceCard service={service} />
              </Grid>
            ))}
          </Grid>

          {filtered.length === 0 && (
            <Typography color="text.secondary">
              No digital services match your search.
            </Typography>
          )}

          <Typography
            variant="caption"
            color="text.secondary"
          >
            Showing {filtered.length} demonstration services.
          </Typography>
        </Stack>
      </Box>
    </Stack>
  );
}