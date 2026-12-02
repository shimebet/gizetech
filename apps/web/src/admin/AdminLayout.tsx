import { useState } from 'react';
import type { ReactNode } from 'react';

import {
  Box,
  Breadcrumbs,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Paper,
  Stack,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';

import {
  Menu as MenuIcon,
  ChevronLeft,
  ChevronRight,
  Close,
  DashboardOutlined,
  Newspaper,
  SportsSoccer,
  Movie,
  Smartphone,
  School,
  Campaign,
  ShoppingCart,
  SmartToy,
  Info,
  PermMediaOutlined,
  PeopleOutlined,
  AdminPanelSettingsOutlined,
  History,
  SettingsOutlined,
} from '@mui/icons-material';

import {
  Link as RouterLink,
  Outlet,
  useLocation,
} from 'react-router-dom';

import { AccountMenu } from '../auth/AccountMenu';
import { useAdminAccess } from './useAdminAccess';

import {
  ADMIN_NAVIGATION,
  adminPath,
} from './admin-navigation';

type NavigationItem = (typeof ADMIN_NAVIGATION)[number];

const EXPANDED_WIDTH = 264;
const COLLAPSED_WIDTH = 76;

const NAVIGATION_ICONS: Record<string, ReactNode> = {
  '': <DashboardOutlined />,
  news: <Newspaper />,
  sport: <SportsSoccer />,
  entertainment: <Movie />,
  'digital-services': <Smartphone />,
  training: <School />,
  promotions: <Campaign />,
  marketplace: <ShoppingCart />,
  'ai-assistant': <SmartToy />,
  about: <Info />,
  media: <PermMediaOutlined />,
  users: <PeopleOutlined />,
  roles: <AdminPanelSettingsOutlined />,
  audit: <History />,
  settings: <SettingsOutlined />,
};

function isActivePath(
  pathname: string,
  item: NavigationItem,
): boolean {
  const current =
    pathname.replace(/\/+$/, '').toLowerCase();

  const target = adminPath(item.path).toLowerCase();

  return item.path === ''
    ? current === target
    : current === target ||
        current.startsWith(`${target}/`);
}

interface SidebarProps {
  readonly items: readonly NavigationItem[];
  readonly pathname: string;
  readonly collapsed: boolean;
  readonly mobile: boolean;
  readonly onToggle: () => void;
  readonly onNavigate: () => void;
}

function AdminSidebar({
  items,
  pathname,
  collapsed,
  mobile,
  onToggle,
  onNavigate,
}: SidebarProps) {
  const dashboard = items.filter(
    (item) => item.path === '',
  );

  const content = items.filter(
    (item) => item.group === 'content',
  );

  const system = items.filter(
    (item) =>
      item.group === 'system' &&
      item.path !== '',
  );

  function renderItem(item: NavigationItem) {
    const selected = isActivePath(pathname, item);

    return (
      <Tooltip
        key={item.path}
        title={collapsed ? item.title : ''}
        placement="right"
      >
        <ListItemButton
          component={RouterLink}
          to={adminPath(item.path)}
          selected={selected}
          aria-label={item.title}
          aria-current={selected ? 'page' : undefined}
          onClick={onNavigate}
          sx={{
            minHeight: 44,
            mb: 0.5,
            px: collapsed ? 1 : 1.5,
            borderRadius: 2,
            justifyContent: collapsed
              ? 'center'
              : 'flex-start',
            color: '#e2e8f0',
            '&:hover': {
              bgcolor: 'rgba(255,255,255,0.09)',
            },
            '&.Mui-selected': {
              bgcolor: '#2563eb',
              color: '#ffffff',
            },
            '&.Mui-selected:hover': {
              bgcolor: '#1d4ed8',
            },
            '&.Mui-focusVisible': {
              outline: '2px solid #93c5fd',
              outlineOffset: -2,
            },
          }}
        >
          <ListItemIcon
            sx={{
              minWidth: collapsed ? 0 : 36,
              color: 'inherit',
              justifyContent: 'center',
              mr: collapsed ? 0 : 1,
            }}
          >
            {NAVIGATION_ICONS[item.path] ??
              <Info />}
          </ListItemIcon>

          {!collapsed && (
            <ListItemText
              primary={item.title}
              slotProps={{
                primary: {
                  sx: {
                    fontSize: 13,
                    fontWeight: selected ? 700 : 500,
                  },
                },
              }}
            />
          )}
        </ListItemButton>
      </Tooltip>
    );
  }

  function renderGroup(
    label: string,
    entries: readonly NavigationItem[],
  ) {
    if (entries.length === 0) {
      return null;
    }

    return (
      <Box sx={{ mt: 2 }}>
        {collapsed ? (
          <Divider
            sx={{
              mb: 1,
              borderColor: 'rgba(255,255,255,0.15)',
            }}
          />
        ) : (
          <Typography
            variant="caption"
            sx={{
              display: 'block',
              px: 1.5,
              mb: 1,
              color: '#a8c1de',
              fontSize: 10,
              fontWeight: 700,
              letterSpacing: 0.8,
            }}
          >
            {label}
          </Typography>
        )}

        <List disablePadding>
          {entries.map(renderItem)}
        </List>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        minHeight: 0,
        bgcolor: '#102c50',
        color: '#ffffff',
      }}
    >
      <Stack
        direction="row"
        spacing={1}
        sx={{
          minHeight: 76,
          px: collapsed ? 1 : 2,
          alignItems: 'center',
          justifyContent: collapsed
            ? 'center'
            : 'space-between',
        }}
      >
        {!collapsed && (
          <Box sx={{ minWidth: 0 }}>
            <Typography
              variant="h6"
              sx={{
                fontWeight: 900,
                lineHeight: 1.2,
                letterSpacing: 0.3,
              }}
            >
              GIZE TECH
            </Typography>

            <Typography
              variant="caption"
              sx={{
                color: '#a8c1de',
                letterSpacing: 1.2,
                fontSize: 10,
              }}
            >
              ADMINISTRATION
            </Typography>
          </Box>
        )}

        <IconButton
          onClick={onToggle}
          aria-label={
            mobile
              ? 'Close navigation'
              : collapsed
                ? 'Expand sidebar'
                : 'Collapse sidebar'
          }
          sx={{ color: '#ffffff' }}
        >
          {mobile ? (
            <Close />
          ) : collapsed ? (
            <ChevronRight />
          ) : (
            <ChevronLeft />
          )}
        </IconButton>
      </Stack>

      <Divider
        sx={{
          borderColor: 'rgba(255,255,255,0.12)',
        }}
      />

      <Box
        component="nav"
        aria-label="Administration navigation"
        sx={{
          flex: 1,
          minHeight: 0,
          overflowY: 'auto',
          overflowX: 'hidden',
          px: 1,
          py: 2,
          scrollbarWidth: 'thin',
          scrollbarColor: '#54769c transparent',
        }}
      >
        <List disablePadding>
          {dashboard.map(renderItem)}
        </List>

        {renderGroup(
          'CONTENT MANAGEMENT',
          content,
        )}

        {renderGroup(
          'SYSTEM MANAGEMENT',
          system,
        )}
      </Box>

      {!collapsed && (
        <Box
          sx={{
            px: 2,
            py: 1.5,
            borderTop:
              '1px solid rgba(255,255,255,0.12)',
          }}
        >
          <Typography
            variant="caption"
            sx={{ color: '#a8c1de' }}
          >
            Gize Tech Administration
          </Typography>
        </Box>
      )}
    </Box>
  );
}

export function AdminLayout({
  children,
}: {
  readonly children?: ReactNode;
}) {
  const theme = useTheme();
  const desktop = useMediaQuery(
    theme.breakpoints.up('md'),
  );

  const location = useLocation();

  const {
    hasPermission,
    canAccessAdmin,
  } = useAdminAccess();

  const [collapsed, setCollapsed] =
    useState(false);

  const [mobileOpen, setMobileOpen] =
    useState(false);

  const visibleItems = ADMIN_NAVIGATION.filter(
    (item) =>
      canAccessAdmin &&
      hasPermission(item.permission),
  );

  const activeItem = visibleItems.find(
    (item) =>
      isActivePath(location.pathname, item),
  );

  const firstWorkspace = visibleItems[0];

  const sidebarWidth = collapsed
    ? COLLAPSED_WIDTH
    : EXPANDED_WIDTH;

  function toggleSidebar() {
    if (desktop) {
      setCollapsed((value) => !value);
    } else {
      setMobileOpen((value) => !value);
    }
  }

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        bgcolor: 'background.default',
      }}
    >
      {desktop ? (
        <Box
          component="aside"
          sx={{
            width: sidebarWidth,
            flexShrink: 0,
            transition: 'width 180ms ease',
            '@media (prefers-reduced-motion: reduce)': {
              transition: 'none',
            },
          }}
        >
          <Box
            sx={{
              position: 'sticky',
              top: 0,
              height: '100vh',
              overflow: 'hidden',
            }}
          >
            <AdminSidebar
              items={visibleItems}
              pathname={location.pathname}
              collapsed={collapsed}
              mobile={false}
              onToggle={toggleSidebar}
              onNavigate={() => {
                setMobileOpen(false);
              }}
            />
          </Box>
        </Box>
      ) : (
        <Drawer
          anchor="left"
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          slotProps={{
            paper: {
              sx: {
                width: EXPANDED_WIDTH,
                maxWidth: '85vw',
                bgcolor: '#102c50',
              },
            },
          }}
        >
          <AdminSidebar
            items={visibleItems}
            pathname={location.pathname}
            collapsed={false}
            mobile
            onToggle={() => setMobileOpen(false)}
            onNavigate={() => setMobileOpen(false)}
          />
        </Drawer>
      )}

      <Box
        sx={{
          flex: 1,
          minWidth: 0,
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <Paper
          component="header"
          square
          elevation={0}
          sx={{
            position: 'sticky',
            top: 0,
            zIndex: 10,
            borderBottom: 1,
            borderColor: 'divider',
          }}
        >
          <Stack
            direction="row"
            spacing={1.5}
            sx={{
              minHeight: 65,
              px: { xs: 1.5, md: 3 },
              alignItems: 'center',
            }}
          >
            <IconButton
              onClick={toggleSidebar}
              aria-label={
                desktop
                  ? 'Toggle sidebar'
                  : 'Open administration navigation'
              }
              aria-expanded={
                desktop ? !collapsed : mobileOpen
              }
            >
              <MenuIcon />
            </IconButton>

            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Breadcrumbs
                aria-label="Administration breadcrumb"
                sx={{
                  display: {
                    xs: 'none',
                    sm: 'block',
                  },
                  fontSize: 13,
                }}
              >
                {firstWorkspace ? (
                  <Typography
                    component={RouterLink}
                    to={adminPath(firstWorkspace.path)}
                    color="text.secondary"
                    variant="body2"
                    sx={{ textDecoration: 'none' }}
                  >
                    Administration
                  </Typography>
                ) : (
                  <Typography variant="body2">
                    Administration
                  </Typography>
                )}

                <Typography
                  variant="body2"
                  color="text.primary"
                  sx={{ fontWeight: 600 }}
                >
                  {activeItem?.title ?? 'Workspace'}
                </Typography>
              </Breadcrumbs>

              <Typography
                noWrap
                sx={{
                  display: {
                    xs: 'block',
                    sm: 'none',
                  },
                  fontWeight: 700,
                  fontSize: 14,
                }}
              >
                {activeItem?.title ?? 'Administration'}
              </Typography>
            </Box>

            <AccountMenu />
          </Stack>
        </Paper>

        <Box
          component="main"
          id="admin-main-content"
          sx={{
            flex: 1,
            minWidth: 0,
            p: { xs: 2, sm: 3, lg: 4 },
          }}
        >
          {children === undefined
            ? <Outlet />
            : children}
        </Box>
      </Box>
    </Box>
  );
}