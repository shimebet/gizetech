import {
  Route,
  Routes,
  Link as RouterLink,
} from 'react-router-dom';

import {
  Box,
  Button,
  Paper,
  Stack,
  Typography,
} from '@mui/material';

import {
  AdminRouteBoundary,
} from './AdminRouteBoundary';

import {
  AdminPermissionRoute,
} from './AdminPermissionRoute';

import {
  AdminWorkspacePage,
} from './AdminWorkspacePage';

import {
  AdminDashboardPage,
} from './AdminDashboardPage';

import {
  AdminLoginBridge,
} from './AdminLoginBridge';

import {
  ADMIN_NAVIGATION,
} from './admin-navigation';

function AdminNotFoundPage() {
  return (
    <Box sx={{ p: 4 }}>
      <Paper
        variant="outlined"
        sx={{ maxWidth: 640, mx: 'auto', p: 4 }}
      >
        <Stack spacing={2}>
          <Typography variant="h5">
            Administration page not found
          </Typography>

          <Button
            component={RouterLink}
            to="/admin"
            variant="contained"
          >
            Return to administration
          </Button>
        </Stack>
      </Paper>
    </Box>
  );
}

export function AdminRoutes() {
  return (
    <Routes>
      <Route
        path="login"
        element={<AdminLoginBridge />}
      />

      <Route element={<AdminRouteBoundary />}>
        <Route
          index
          element={
            <AdminPermissionRoute
              permissions={['dashboard.read']}
            >
              <AdminDashboardPage />
            </AdminPermissionRoute>
          }
        />

        {ADMIN_NAVIGATION.filter(
          (item) => item.path !== '',
        ).map((item) => (
          <Route
            key={item.path}
            path={item.path}
            element={
              <AdminPermissionRoute
                permissions={[item.permission]}
              >
                <AdminWorkspacePage
                  title={item.title}
                />
              </AdminPermissionRoute>
            }
          />
        ))}

        <Route
          path="*"
          element={<AdminNotFoundPage />}
        />
      </Route>
    </Routes>
  );
}