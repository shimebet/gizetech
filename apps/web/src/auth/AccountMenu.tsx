import { useState } from 'react';
import type { MouseEvent } from 'react';

import {
  Avatar,
  Box,
  Button,
  Divider,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Typography,
} from '@mui/material';

import {
  AccountCircleOutlined,
  AdminPanelSettingsOutlined,
  ArrowDropDown,
  HomeOutlined,
  Logout,
  Refresh,
} from '@mui/icons-material';

import {
  Link as RouterLink,
  useNavigate,
} from 'react-router-dom';

import { useAuth } from './useAuth';
import { useAdminAccess } from '../admin/useAdminAccess';

import {
  AdminAccessProvider,
} from '../admin/AdminAccessProvider';

import {
  ADMIN_NAVIGATION,
  adminPath,
} from '../admin/admin-navigation';

function AccountMenuContent() {
  const { user, busy, signOut } = useAuth();

  const {
    status,
    access,
    canAccessAdmin,
    hasPermission,
    refresh,
  } = useAdminAccess();

  const navigate = useNavigate();

  const [anchor, setAnchor] =
    useState<HTMLElement | null>(null);

  const open = Boolean(anchor);

  function closeMenu() {
    setAnchor(null);
  }

  function openMenu(event: MouseEvent<HTMLElement>) {
    setAnchor(event.currentTarget);
  }

  async function logout() {
    closeMenu();
    await signOut();
    navigate('/', { replace: true });
  }

  if (!user) {
    return (
      <Button
        component={RouterLink}
        to="/login"
        variant="contained"
        size="small"
        disabled={busy}
      >
        Sign in
      </Button>
    );
  }

  const verifiedAdmin =
    !busy &&
    status === 'authorized' &&
    canAccessAdmin &&
    access?.userId === user.id;

  const allowedWorkspace = verifiedAdmin
    ? ADMIN_NAVIGATION.find(
        (item) => hasPermission(item.permission),
      )
    : undefined;

  const destination = allowedWorkspace
    ? adminPath(allowedWorkspace.path)
    : null;

  const initials =
    (
      [
        user.firstName?.charAt(0),
        user.lastName?.charAt(0),
      ].filter(Boolean).join('') ||
      user.username.slice(0, 2)
    ).toUpperCase();

  const accountLabel = verifiedAdmin
    ? access.roles
        .map((role) =>
          role
            .toLowerCase()
            .split('_')
            .map((word) =>
              word.charAt(0).toUpperCase() +
              word.slice(1),
            )
            .join(' '),
        )
        .join(', ')
    : status === 'denied'
      ? 'Public account'
      : 'Signed-in account';

  return (
    <>
      <Button
        id="gize-account-menu-button"
        aria-label="Open account menu"
        aria-haspopup="menu"
        aria-expanded={open ? true : undefined}
        aria-controls={
          open ? 'gize-account-menu' : undefined
        }
        onClick={openMenu}
        disabled={busy}
        color="inherit"
        size="small"
        sx={{
          minWidth: 0,
          gap: 1,
          px: 1,
          whiteSpace: 'nowrap',
        }}
      >
        <Avatar
          sx={{
            width: 34,
            height: 34,
            bgcolor: 'primary.main',
            fontSize: 13,
            fontWeight: 700,
          }}
        >
          {initials}
        </Avatar>

        <Box
          component="span"
          sx={{
            display: { xs: 'none', lg: 'block' },
            maxWidth: 140,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {user.username}
        </Box>

        <ArrowDropDown fontSize="small" />
      </Button>

      <Menu
        id="gize-account-menu"
        anchorEl={anchor}
        open={open}
        onClose={closeMenu}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
        slotProps={{
          paper: {
            sx: {
              width: 290,
              maxWidth: 'calc(100vw - 32px)',
              mt: 1,
            },
          },
          list: {
            'aria-labelledby':
              'gize-account-menu-button',
          },
        }}
      >
        <Box sx={{ px: 2, py: 1.5 }}>
          <Typography
            variant="subtitle1"
            sx={{
              fontWeight: 700,
              overflowWrap: 'anywhere',
            }}
          >
            {user.username}
          </Typography>

          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ overflowWrap: 'anywhere' }}
          >
            {accountLabel}
          </Typography>
        </Box>

        <Divider />

        <MenuItem
          component={RouterLink}
          to="/account"
          onClick={closeMenu}
        >
          <ListItemIcon>
            <AccountCircleOutlined fontSize="small" />
          </ListItemIcon>
          <ListItemText primary="My account" />
        </MenuItem>

        {destination && (
          <MenuItem
            component={RouterLink}
            to={destination}
            onClick={closeMenu}
          >
            <ListItemIcon>
              <AdminPanelSettingsOutlined
                fontSize="small"
                color="primary"
              />
            </ListItemIcon>
            <ListItemText
              primary="Administration portal"
            />
          </MenuItem>
        )}

        <MenuItem
          component={RouterLink}
          to="/"
          onClick={closeMenu}
        >
          <ListItemIcon>
            <HomeOutlined fontSize="small" />
          </ListItemIcon>
          <ListItemText primary="Public website" />
        </MenuItem>

        {(status === 'error' ||
          status === 'denied') && (
          <MenuItem
            onClick={() => {
              closeMenu();
              refresh();
            }}
          >
            <ListItemIcon>
              <Refresh fontSize="small" />
            </ListItemIcon>
            <ListItemText
              primary="Refresh permissions"
            />
          </MenuItem>
        )}

        <Divider />

        <MenuItem
          disabled={busy}
          onClick={() => void logout()}
          sx={{ color: 'error.main' }}
        >
          <ListItemIcon>
            <Logout
              fontSize="small"
              color="error"
            />
          </ListItemIcon>
          <ListItemText primary="Sign out" />
        </MenuItem>
      </Menu>
    </>
  );
}

export function AccountMenu() {
  const { user } = useAuth();

  return (
    <AccountMenuContent
      key={user?.id ?? 'guest'}
    />
  );
}

export function PublicAccountMenu() {
  return (
    <AdminAccessProvider>
      <AccountMenu />
    </AdminAccessProvider>
  );
}