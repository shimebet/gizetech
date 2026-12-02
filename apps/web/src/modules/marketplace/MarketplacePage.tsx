import { useState } from 'react';

import {
  Box,
  Button,
  Chip,
  FormControl,
  Grid,
  InputAdornment,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  TextField,
  Typography
} from '@mui/material';

import {
  Search,
  StorefrontOutlined,
  ArrowForward,
  Inventory2Outlined,
  CategoryOutlined,
  CheckCircleOutlined,
  StarOutlineOutlined
} from '@mui/icons-material';

import { Link as RouterLink } from 'react-router-dom';

import {
  marketplaceCategories,
  marketplaceProducts
} from './marketplace.data';

import { ProductCard } from './ProductCard';

import type {
  ProductAvailability,
  ProductCategory
} from './marketplace.types';

type SortOption =
  | 'featured'
  | 'price-asc'
  | 'price-desc'
  | 'name';

const availabilityOptions:
  Array<'All' | ProductAvailability> = [
    'All',
    'Available',
    'Coming Soon',
    'Out of Stock'
  ];

export default function MarketplacePage() {
  const [search, setSearch] = useState('');

  const [category, setCategory] =
    useState<'All' | ProductCategory>('All');

  const [availability, setAvailability] =
    useState<'All' | ProductAvailability>('All');

  const [sort, setSort] =
    useState<SortOption>('featured');

  const [maxPrice, setMaxPrice] = useState('');

  const featured = marketplaceProducts.filter(
    (product) => product.featured
  );

  const hero = featured[0];

  const marketplaceStats = {
    total: marketplaceProducts.length,
    categories: marketplaceCategories.length - 1,
    available: marketplaceProducts.filter(
      (product) => product.availability === 'Available'
    ).length,
    featured: featured.length
  };

  const term = search.trim().toLowerCase();
  const parsedMaxPrice = Number(maxPrice);

  const filtered = marketplaceProducts
    .filter((product) => {
      const matchesSearch =
        !term ||
        `${product.name} ${product.category} ${product.description}`
          .toLowerCase()
          .includes(term);

      const matchesCategory =
        category === 'All' ||
        product.category === category;

      const matchesAvailability =
        availability === 'All' ||
        product.availability === availability;

      const matchesPrice =
        maxPrice.trim() === '' ||
        (Number.isFinite(parsedMaxPrice) &&
          parsedMaxPrice >= 0 &&
          product.price <= parsedMaxPrice);

      return (
        matchesSearch &&
        matchesCategory &&
        matchesAvailability &&
        matchesPrice
      );
    })
    .sort((a, b) => {
      if (sort === 'price-asc') {
        return a.price - b.price;
      }

      if (sort === 'price-desc') {
        return b.price - a.price;
      }

      if (sort === 'name') {
        return a.name.localeCompare(b.name);
      }

      return Number(b.featured) - Number(a.featured);
    });

  return (
    <Stack spacing={4}>
      <Box>
        <Stack
          direction="row"
          spacing={2}
          sx={{ alignItems: 'center', mb: 2 }}
        >
          <StorefrontOutlined
            color="primary"
            fontSize="large"
          />

          <Typography
            variant="h4"
            sx={{ fontWeight: 800 }}
          >
            Gize Tech Marketplace
          </Typography>
        </Stack>

        <Typography color="text.secondary">
          Explore products and discover future online
          shopping experiences.
        </Typography>
      </Box>

      <Paper
        variant="outlined"
        sx={{ p: 2, borderRadius: 2 }}
      >
        <Typography
          variant="body2"
          color="text.secondary"
        >
          Demonstration marketplace only.
          Products, sellers, prices and availability
          are illustrative. Purchasing is not enabled.
        </Typography>
      </Paper>

      {hero && (
        <Paper
          component="section"
          sx={{
            p: { xs: 3, md: 5 },
            borderRadius: 4,
            background:
              'linear-gradient(135deg, #0f766e 0%, #111827 100%)',
            color: '#fff'
          }}
        >
          <Stack spacing={3}>
            <Chip
              label="Featured Marketplace Experience"
              sx={{
                alignSelf: 'flex-start',
                bgcolor: '#fff',
                color: '#111827',
                fontWeight: 700
              }}
            />

            <Typography
              variant="h3"
              component="h2"
              sx={{
                fontWeight: 800,
                maxWidth: 760,
                fontSize: {
                  xs: '2rem',
                  md: '3rem'
                }
              }}
            >
              Discover Products with Gize Tech
            </Typography>

            <Typography
              sx={{
                maxWidth: 680,
                lineHeight: 1.8,
                opacity: 0.9
              }}
            >
              Explore product categories, compare sample
              listings, and preview the future Gize Tech
              online shopping experience.
            </Typography>

            <Typography
              variant="subtitle1"
              sx={{ fontWeight: 700 }}
            >
              Featured: {hero.name}
            </Typography>

            <Button
              component={RouterLink}
              to={`/marketplace/${hero.id}`}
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
              Explore Featured Product
            </Button>

            <Typography
              variant="caption"
              sx={{ opacity: 0.85 }}
            >
              Demonstration products only. Purchasing,
              ordering and payments are not available.
            </Typography>
          </Stack>
        </Paper>
      )}

      <Box component="section">
        <Typography
          variant="h5"
          sx={{ fontWeight: 800, mb: 3 }}
        >
          Marketplace Experience Dashboard
        </Typography>

        <Grid container spacing={2}>
          {[
            {
              label: 'Sample Products',
              value: marketplaceStats.total,
              icon: <Inventory2Outlined color="primary" />
            },
            {
              label: 'Product Categories',
              value: marketplaceStats.categories,
              icon: <CategoryOutlined color="primary" />
            },
            {
              label: 'Marked Available',
              value: marketplaceStats.available,
              icon: <CheckCircleOutlined color="success" />
            },
            {
              label: 'Featured Products',
              value: marketplaceStats.featured,
              icon: <StarOutlineOutlined color="primary" />
            }
          ].map((stat) => (
            <Grid
              key={stat.label}
              size={{ xs: 6, md: 3 }}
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
          Browse Product Categories
        </Typography>

        <Grid container spacing={2}>
          {marketplaceCategories
            .filter((item) => item !== 'All')
            .map((item) => {
              const count = marketplaceProducts.filter(
                (product) => product.category === item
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
                      <CategoryOutlined color="primary" />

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
                        {count} products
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
          Featured Products
        </Typography>

        <Grid container spacing={3}>
          {featured.map((product) => (
            <Grid
              key={product.id}
              size={{ xs: 12, sm: 6, lg: 4 }}
            >
              <ProductCard product={product} />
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
            Explore Products
          </Typography>

          <TextField
            fullWidth
            label="Search products"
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
            sx={{ gap: 1, flexWrap: 'wrap' }}
          >
            {marketplaceCategories.map((item) => (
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

          <Grid container spacing={2}>
            <Grid size={{ xs: 12, md: 4 }}>
              <FormControl fullWidth>
                <InputLabel id="availability-label">
                  Availability
                </InputLabel>

                <Select
                  labelId="availability-label"
                  value={availability}
                  label="Availability"
                  onChange={(event) =>
                    setAvailability(
                      event.target.value as
                        'All' | ProductAvailability
                    )
                  }
                >
                  {availabilityOptions.map((item) => (
                    <MenuItem key={item} value={item}>
                      {item}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid size={{ xs: 12, md: 4 }}>
              <TextField
                fullWidth
                type="number"
                label="Maximum price (ETB)"
                value={maxPrice}
                onChange={(event) =>
                  setMaxPrice(event.target.value)
                }
                slotProps={{
                  htmlInput: {
                    min: 0
                  }
                }}
              />
            </Grid>

            <Grid size={{ xs: 12, md: 4 }}>
              <FormControl fullWidth>
                <InputLabel id="sort-label">
                  Sort products
                </InputLabel>

                <Select
                  labelId="sort-label"
                  value={sort}
                  label="Sort products"
                  onChange={(event) =>
                    setSort(
                      event.target.value as SortOption
                    )
                  }
                >
                  <MenuItem value="featured">
                    Featured first
                  </MenuItem>

                  <MenuItem value="price-asc">
                    Price: Low to High
                  </MenuItem>

                  <MenuItem value="price-desc">
                    Price: High to Low
                  </MenuItem>

                  <MenuItem value="name">
                    Name: A to Z
                  </MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>

          <Grid container spacing={3}>
            {filtered.map((product) => (
              <Grid
                key={product.id}
                size={{ xs: 12, sm: 6, lg: 4 }}
              >
                <ProductCard product={product} />
              </Grid>
            ))}
          </Grid>

          {filtered.length === 0 && (
            <Typography color="text.secondary">
              No products match your filters.
            </Typography>
          )}

          <Typography
            variant="caption"
            color="text.secondary"
          >
            Showing {filtered.length} demonstration products.
          </Typography>
        </Stack>
      </Box>
    </Stack>
  );
}