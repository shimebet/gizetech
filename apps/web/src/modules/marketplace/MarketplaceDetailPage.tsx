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
  InfoOutlined,
  Inventory2Outlined,
  StorefrontOutlined,
  LocalShippingOutlined
} from '@mui/icons-material';

import {
  Link as RouterLink,
  useParams
} from 'react-router-dom';

import {
  formatPrice,
  marketplaceProducts
} from './marketplace.data';

import { ProductCard } from './ProductCard';

export default function MarketplaceDetailPage() {
  const { id } = useParams();

  const product = marketplaceProducts.find(
    (item) => String(item.id) === String(id)
  );

  if (!product) {
    return (
      <Stack spacing={3}>
        <Typography
          variant="h4"
          sx={{ fontWeight: 800 }}
        >
          Product not found
        </Typography>

        <Typography color="text.secondary">
          The requested product listing is unavailable.
        </Typography>

        <Button
          component={RouterLink}
          to="/marketplace"
          startIcon={<ArrowBack />}
          sx={{ alignSelf: 'flex-start' }}
        >
          Back to Marketplace
        </Button>
      </Stack>
    );
  }

  const related = marketplaceProducts
    .filter(
      (item) =>
        item.id !== product.id &&
        item.category === product.category
    )
    .slice(0, 3);

  return (
    <Stack spacing={4}>
      <Button
        component={RouterLink}
        to="/marketplace"
        startIcon={<ArrowBack />}
        sx={{ alignSelf: 'flex-start' }}
      >
        Back to Marketplace
      </Button>

      <Paper
        sx={{
          p: { xs: 3, md: 5 },
          borderRadius: 4,
          background:
            'linear-gradient(135deg, #0f766e, #164e63)',
          color: '#fff'
        }}
      >
        <Stack spacing={3}>
          <Inventory2Outlined sx={{ fontSize: 58 }} />

          <Stack
            direction="row"
            sx={{ gap: 1, flexWrap: 'wrap' }}
          >
            <Chip
              label={product.category}
              sx={{
                bgcolor: '#fff',
                color: '#111827'
              }}
            />

            <Chip
              label={product.availability}
              sx={{
                bgcolor: '#ccfbf1',
                color: '#134e4a'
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
            {product.name}
          </Typography>

          <Typography
            variant="h4"
            sx={{ fontWeight: 800 }}
          >
            {formatPrice(product.price)}
          </Typography>

          <Typography sx={{ opacity: 0.9 }}>
            Demonstration price — not a purchase offer.
          </Typography>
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
              Product Description
            </Typography>

            <Typography sx={{ lineHeight: 1.9 }}>
              {product.description}
            </Typography>
          </Box>

          <Divider />

          <Box>
            <Typography
              variant="h5"
              sx={{ fontWeight: 800, mb: 2 }}
            >
              Product Features
            </Typography>

            <Stack spacing={2}>
              {product.features.map((feature) => (
                <Stack
                  key={feature}
                  direction="row"
                  spacing={2}
                  sx={{ alignItems: 'center' }}
                >
                  <CheckCircleOutlined color="primary" />

                  <Typography>{feature}</Typography>
                </Stack>
              ))}
            </Stack>
          </Box>

          <Divider />

          <Box>
            <Stack
              direction="row"
              spacing={1}
              sx={{ alignItems: 'center', mb: 2 }}
            >
              <StorefrontOutlined color="primary" />

              <Typography
                variant="h5"
                sx={{ fontWeight: 800 }}
              >
                Seller Information
              </Typography>
            </Stack>

            <Typography>{product.seller}</Typography>

            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ mt: 1 }}
            >
              This seller name is fictional and
              used only for demonstration.
            </Typography>
          </Box>

          <Paper
            variant="outlined"
            sx={{ p: 3, borderRadius: 3 }}
          >
            <Stack spacing={2}>
              <Stack
                direction="row"
                spacing={1}
                sx={{ alignItems: 'center' }}
              >
                <InfoOutlined color="primary" />

                <Typography
                  variant="h6"
                  sx={{ fontWeight: 800 }}
                >
                  Product Availability Overview
                </Typography>
              </Stack>

              <Chip
                label={product.availability}
                color={
                  product.availability === 'Available'
                    ? 'success'
                    : product.availability === 'Coming Soon'
                      ? 'info'
                      : 'default'
                }
                sx={{ alignSelf: 'flex-start' }}
              />

              <Typography>
                {product.availability === 'Available'
                  ? 'This sample listing is marked available for demonstration.'
                  : product.availability === 'Coming Soon'
                    ? 'This sample listing is marked coming soon.'
                    : 'This sample listing is marked out of stock.'}
              </Typography>

              <Divider />

              <Stack
                direction="row"
                spacing={1}
                sx={{ alignItems: 'center' }}
              >
                <LocalShippingOutlined color="action" />

                <Typography sx={{ fontWeight: 700 }}>
                  Ordering and Delivery
                </Typography>
              </Stack>

              <Typography
                variant="body2"
                color="text.secondary"
              >
                This is a demonstration product listing.
                Ordering, payments, delivery and seller
                communication are not yet supported.
                Availability and prices are illustrative.
              </Typography>
            </Stack>
          </Paper>
        </Stack>
      </Paper>

      {related.length > 0 && (
        <Box component="section">
          <Typography
            variant="h5"
            sx={{ fontWeight: 800, mb: 3 }}
          >
            Related Products
          </Typography>

          <Grid container spacing={3}>
            {related.map((item) => (
              <Grid
                key={item.id}
                size={{ xs: 12, sm: 6, lg: 4 }}
              >
                <ProductCard product={item} />
              </Grid>
            ))}
          </Grid>
        </Box>
      )}
    </Stack>
  );
}