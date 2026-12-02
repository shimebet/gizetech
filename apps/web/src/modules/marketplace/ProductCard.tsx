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
  Inventory2Outlined
} from '@mui/icons-material';

import { Link as RouterLink } from 'react-router-dom';

import { formatPrice } from './marketplace.data';

import type {
  MarketplaceProduct
} from './marketplace.types';

type Props = {
  product: MarketplaceProduct;
};

export function ProductCard({ product }: Props) {
  return (
    <Card
      variant="outlined"
      sx={{
        height: '100%',
        borderRadius: 3,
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
        to={`/marketplace/${product.id}`}
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'stretch',
          height: '100%'
        }}
      >
        <Box
          sx={{
            minHeight: 145,
            p: 3,
            background:
              'linear-gradient(135deg, #0f766e, #164e63)',
            color: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}
        >
          <Inventory2Outlined sx={{ fontSize: 50 }} />

          {product.featured && (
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
            width: '100%',
            flexGrow: 1
          }}
        >
          <Stack spacing={2}>
            <Stack
              direction="row"
              sx={{ gap: 1, flexWrap: 'wrap' }}
            >
              <Chip
                label={product.category}
                size="small"
                variant="outlined"
              />

              <Chip
                label={product.availability}
                size="small"
                color={
                  product.availability === 'Available'
                    ? 'success'
                    : product.availability === 'Coming Soon'
                      ? 'info'
                      : 'default'
                }
              />
            </Stack>

            <Typography
              variant="h6"
              sx={{ fontWeight: 800 }}
            >
              {product.name}
            </Typography>

            <Typography
              variant="h6"
              color="primary"
              sx={{ fontWeight: 800 }}
            >
              {formatPrice(product.price)}
            </Typography>

            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ lineHeight: 1.7 }}
            >
              {product.description}
            </Typography>

            <Stack
              direction="row"
              spacing={1}
              sx={{
                alignItems: 'center',
                color: 'primary.main'
              }}
            >
              <Typography
                variant="body2"
                sx={{ fontWeight: 700 }}
              >
                View product details
              </Typography>

              <ArrowForward fontSize="small" />
            </Stack>
          </Stack>
        </CardContent>
      </CardActionArea>
    </Card>
  );
}