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
  InfoOutlined
} from '@mui/icons-material';

import {
  Link as RouterLink,
  useParams
} from 'react-router-dom';

import {
  digitalServices
} from './digital-services.data';

import { ServiceCard } from './ServiceCard';

export default function DigitalServiceDetailPage() {
  const { id } = useParams();

  const service = digitalServices.find(
    (item) => String(item.id) === String(id)
  );

  if (!service) {
    return (
      <Stack spacing={3}>
        <Typography
          variant="h4"
          sx={{ fontWeight: 700 }}
        >
          Service not found
        </Typography>

        <Typography color="text.secondary">
          The requested digital service is unavailable.
        </Typography>

        <Button
          component={RouterLink}
          to="/digital-services"
          startIcon={<ArrowBack />}
          sx={{ alignSelf: 'flex-start' }}
        >
          Back to Digital Services
        </Button>
      </Stack>
    );
  }

  const related = digitalServices
    .filter(
      (item) =>
        item.id !== service.id &&
        item.category === service.category
    )
    .slice(0, 3);

  return (
    <Stack spacing={4}>
      <Button
        component={RouterLink}
        to="/digital-services"
        startIcon={<ArrowBack />}
        sx={{ alignSelf: 'flex-start' }}
      >
        Back to Digital Services
      </Button>

      <Paper
        sx={{
          p: { xs: 3, md: 5 },
          borderRadius: 4,
          background:
            'linear-gradient(135deg, #064e3b 0%, #111827 100%)',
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
              label={service.category}
              sx={{
                bgcolor: '#fff',
                color: '#111827'
              }}
            />

            <Chip
              label={service.status}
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
            {service.title}
          </Typography>

          <Typography
            sx={{
              maxWidth: 750,
              lineHeight: 1.8,
              opacity: 0.9
            }}
          >
            {service.summary}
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
              About This Service
            </Typography>

            <Stack spacing={3}>
              {service.description.map(
                (paragraph, index) => (
                  <Typography
                    key={index}
                    variant="body1"
                    sx={{ lineHeight: 1.9 }}
                  >
                    {paragraph}
                  </Typography>
                )
              )}
            </Stack>
          </Box>

          <Divider />

          {service.requirements &&
            service.requirements.length > 0 && (
              <Box>
                <Typography
                  variant="h5"
                  sx={{ fontWeight: 800, mb: 2 }}
                >
                  Information and Requirements
                </Typography>

                <Stack spacing={2}>
                  {service.requirements.map(
                    (requirement) => (
                      <Stack
                        key={requirement}
                        direction="row"
                        spacing={2}
                        sx={{ alignItems: 'flex-start' }}
                      >
                        <CheckCircleOutlined
                          color="primary"
                          fontSize="small"
                        />

                        <Typography
                          variant="body2"
                          color="text.secondary"
                        >
                          {requirement}
                        </Typography>
                      </Stack>
                    )
                  )}
                </Stack>
              </Box>
            )}

          <Paper
            variant="outlined"
            sx={{
              p: 3,
              borderRadius: 2
            }}
          >
            <Stack
              direction="row"
              spacing={2}
              sx={{ alignItems: 'flex-start' }}
            >
              <InfoOutlined color="primary" />

              <Box>
                <Typography
                  sx={{ fontWeight: 700, mb: 1 }}
                >
                  Service Availability
                </Typography>

                <Typography
                  variant="body2"
                  color="text.secondary"
                >
                  Current status: {service.status}.
                  This page is informational or demonstrational.
                  It does not submit applications,
                  access accounts or process payments.
                </Typography>
              </Box>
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
            Related Digital Services
          </Typography>

          <Grid container spacing={3}>
            {related.map((item) => (
              <Grid
                key={item.id}
                size={{ xs: 12, md: 6, lg: 4 }}
              >
                <ServiceCard service={item} />
              </Grid>
            ))}
          </Grid>
        </Box>
      )}
    </Stack>
  );
}