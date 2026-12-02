import {
  Alert,
  Box,
  Button,
  Chip,
  Grid,
  Paper,
  Stack,
  Typography,
} from '@mui/material';

import {
  Link as RouterLink,
} from 'react-router-dom';

import { useAdminAccess } from './useAdminAccess';

import {
  ADMIN_NAVIGATION,
  adminPath,
} from './admin-navigation';

export function AdminWorkspacePage({
  title,
  dashboard = false,
}: {
  title: string;
  dashboard?: boolean;
}) {
  const { hasAllPermissions } = useAdminAccess();

  const visibleNavigation = ADMIN_NAVIGATION.filter(
    (item) =>
      item.path !== '' &&
      hasAllPermissions([item.permission]),
  );

  return (
    <Box sx={{ minWidth: 0 }}>
        <Stack spacing={3}>
          <Box>
            <Typography variant="h4" gutterBottom>
              {title}
            </Typography>

            <Chip
              label="Protected administration workspace"
              color="success"
              variant="outlined"
            />
          </Box>

          {dashboard ? (
            <>
              <Alert severity="info">
                Administrator authorization verified.
                Select a module to open its workspace.
                Content management features will be
                implemented in subsequent phases.
              </Alert>

              <Grid container spacing={2}>
                {visibleNavigation.map((item) => (
                  <Grid
                    key={item.path}
                    size={{ xs: 12, sm: 6, md: 4 }}
                  >
                    <Paper
                      variant="outlined"
                      sx={{ p: 3, height: '100%' }}
                    >
                      <Stack spacing={2}>
                        <Typography
                          variant="h6"
                          sx={{ fontWeight: 700 }}
                        >
                          {item.title}
                        </Typography>

                        <Typography
                          variant="body2"
                          color="text.secondary"
                        >
                          {item.group === 'content'
                            ? 'Content management'
                            : 'System administration'}
                        </Typography>

                        <Button
                          component={RouterLink}
                          to={adminPath(item.path)}
                          variant="outlined"
                        >
                          Open workspace
                        </Button>
                      </Stack>
                    </Paper>
                  </Grid>
                ))}
              </Grid>
            </>
          ) : (
            <Paper variant="outlined" sx={{ p: 4 }}>
              <Stack spacing={2}>
                <Alert severity="info">
                  This protected workspace is registered.
                  Management functionality is not yet
                  implemented.
                </Alert>

                <Button
                  component={RouterLink}
                  to="/admin"
                  variant="contained"
                  sx={{ alignSelf: 'flex-start' }}
                >
                  Administration dashboard
                </Button>
              </Stack>
            </Paper>
          )}
        </Stack>
    </Box>
  );
}