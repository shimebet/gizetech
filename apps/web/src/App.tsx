import { AdminRoutes } from './admin/AdminRoutes';
import ProtectedRoute from './auth/ProtectedRoute';
import { AuthProvider } from './auth/AuthContext';
import { PublicAccountMenu } from './auth/AccountMenu';
import AuthPage from './auth/AuthPage';
import AccountPage from './auth/AccountPage';
import { lazy, Suspense, useState } from 'react';
const SportPage = lazy(() => import('./modules/sport/SportPage'));
const MatchDetailPage = lazy(
  () => import('./modules/sport/MatchDetailPage')
);
const SportArticlePage = lazy(
  () => import('./modules/sport/SportArticlePage')
);
const EntertainmentPage = lazy(
  () => import('./modules/entertainment/EntertainmentPage')
);
const EntertainmentDetailPage = lazy(
  () => import('./modules/entertainment/EntertainmentDetailPage')
);

const DigitalServicesPage = lazy(
  () => import('./modules/digital-services/DigitalServicesPage')
);

const DigitalServiceDetailPage = lazy(
  () => import('./modules/digital-services/DigitalServiceDetailPage')
);

const TrainingPage = lazy(
  () => import('./modules/training/TrainingPage')
);

const TrainingDetailPage = lazy(
  () => import('./modules/training/TrainingDetailPage')
);

const PromotionPage = lazy(
  () => import('./modules/promotions/PromotionPage')
);

const PromotionDetailPage = lazy(
  () => import('./modules/promotions/PromotionDetailPage')
);

const MarketplacePage = lazy(
  () => import('./modules/marketplace/MarketplacePage')
);

const MarketplaceDetailPage = lazy(
  () => import('./modules/marketplace/MarketplaceDetailPage')
);

const AiAssistantPage = lazy(
  () => import('./modules/ai-assistant/AiAssistantPage')
);
const NewsPage = lazy(() =>
  import('./modules/news/NewsPage').then((module) => ({
    default: module.NewsPage
  }))
);

const NewsDetailPage = lazy(() =>
  import('./modules/news/NewsPage').then((module) => ({
    default: module.NewsDetailPage
  }))
);
import {
  AppBar, Toolbar, Typography, Button, Box, Container,
  Grid, Card, CardContent, CardActionArea, Chip,
  Drawer, List, ListItemButton, ListItemIcon,
  ListItemText, IconButton, Stack, Paper, Divider,
  CssBaseline, ThemeProvider, createTheme
} from '@mui/material';
import {
  Menu as MenuIcon,
  Newspaper, SportsSoccer, Movie, Smartphone,
  School, Campaign, ShoppingCart, SmartToy,
  Info, Home, ArrowForward, Search
} from '@mui/icons-material';
import {
  BrowserRouter, Routes, Route,
  Link as RouterLink, useLocation, useParams
} from 'react-router-dom';
import type { ReactNode } from 'react';

type ModuleItem = {
  title: string;
  path: string;
  description: string;
  icon: ReactNode;
  color: string;
};

const modules: ModuleItem[] = [
  {
    title: 'News',
    path: '/news',
    description: 'Latest headlines, stories and updates.',
    icon: <Newspaper />,
    color: '#2563eb'
  },
  {
    title: 'Sport',
    path: '/sport',
    description: 'Sports news, competitions and highlights.',
    icon: <SportsSoccer />,
    color: '#16a34a'
  },
  {
    title: 'Entertainment',
    path: '/entertainment',
    description: 'Movies, music, culture and media.',
    icon: <Movie />,
    color: '#9333ea'
  },
  {
    title: 'Digital Services',
    path: '/digital-services',
    description: 'Convenient digital tools and services.',
    icon: <Smartphone />,
    color: '#0891b2'
  },
  {
    title: 'Training',
    path: '/training',
    description: 'Courses, skills and learning resources.',
    icon: <School />,
    color: '#ea580c'
  },
  {
    title: 'Promotion',
    path: '/promotions',
    description: 'Campaigns, promotions and opportunities.',
    icon: <Campaign />,
    color: '#db2777'
  },
  {
    title: 'Marketplace',
    path: '/marketplace',
    description: 'Discover products and marketplace listings.',
    icon: <ShoppingCart />,
    color: '#ca8a04'
  },
  {
    title: 'AI Assistant',
    path: '/ai-assistant',
    description: 'Explore AI-powered digital assistance.',
    icon: <SmartToy />,
    color: '#4f46e5'
  },
  {
    title: 'About',
    path: '/about',
    description: 'Learn about Gize Tech and its services.',
    icon: <Info />,
    color: '#475569'
  }
];

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#1646a0' },
    secondary: { main: '#0f766e' },
    background: {
      default: '#f5f7fb',
      paper: '#ffffff'
    }
  },
  typography: {
    fontFamily: '"Inter", "Segoe UI", Arial, sans-serif',
    h3: { fontWeight: 800 },
    h4: { fontWeight: 750 },
    h5: { fontWeight: 700 }
  },
  shape: { borderRadius: 12 },
  components: {
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: { textTransform: 'none', fontWeight: 600 }
      }
    },
    MuiCard: {
      styleOverrides: {
        root: { borderRadius: 18 }
      }
    }
  }
});

function ModuleCard({ item }: { item: ModuleItem }) {
  return (
    <Card
      variant="outlined"
      sx={{
        height: '100%',
        transition: 'transform .2s, box-shadow .2s',
        '&:hover': {
          transform: 'translateY(-4px)',
          boxShadow: 5
        }
      }}
    >
      <CardActionArea
        component={RouterLink}
        to={item.path}
        sx={{ height: '100%', p: 1 }}
      >
        <CardContent>
          <Box
            sx={{
              display: 'inline-flex',
              p: 1.5,
              mb: 2,
              borderRadius: 3,
              bgcolor: `${item.color}15`,
              color: item.color
            }}
          >
            {item.icon}
          </Box>

          <Typography variant="h6" sx={{ fontWeight: 700 }} gutterBottom>
            {item.title}
          </Typography>

          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ minHeight: 44 }}
          >
            {item.description}
          </Typography>

          <Box
            sx={{
              mt: 2,
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              color: 'primary.main'
            }}
          >
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              Explore
            </Typography>
            <ArrowForward fontSize="small" />
          </Box>
        </CardContent>
      </CardActionArea>
    </Card>
  );
}

function HomePage() {
  return (
    <>
      <Paper
        elevation={0}
        sx={{
          p: { xs: 3, md: 7 },
          mb: 5,
          borderRadius: 4,
          color: 'white',
          background:
            'linear-gradient(120deg, #12347b 0%, #1760b8 65%, #0f766e 100%)'
        }}
      >
        <Stack spacing={3} sx={{ alignItems: "flex-start" }}>
          <Chip
            label="GIZE TECH SUPER APP"
            sx={{
              bgcolor: 'rgba(255,255,255,.16)',
              color: 'white',
              fontWeight: 700
            }}
          />

          <Typography variant="h3" sx={{ maxWidth: 700 }}>
            Your digital world, all in one place.
          </Typography>

          <Typography
            variant="h6"
            sx={{ maxWidth: 650, opacity: .9, fontWeight: 400 }}
          >
            Discover news, sports, entertainment, digital services,
            training, promotions, shopping and AI assistance.
          </Typography>

          <Button
            component={RouterLink}
            to="/news"
            variant="contained"
            size="large"
            endIcon={<ArrowForward />}
            sx={{
              bgcolor: 'white',
              color: '#12347b',
              '&:hover': { bgcolor: '#eaf1ff' }
            }}
          >
            Explore Gize Tech
          </Button>
        </Stack>
      </Paper>

      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" gutterBottom>
          Explore our services
        </Typography>
        <Typography color="text.secondary">
          Nine connected experiences in one digital platform.
        </Typography>
      </Box>

      <Grid container spacing={3}>
        {modules.map((item) => (
          <Grid key={item.path} size={{ xs: 12, sm: 6, md: 4 }}>
            <ModuleCard item={item} />
          </Grid>
        ))}
      </Grid>
    </>
  );
}

function ModulePage() {
  const { slug } = useParams();

  const item = modules.find(
    (module) => module.path === `/${slug}`
  );

  if (!item) {
    return <NotFoundPage />;
  }

  return (
    <Stack spacing={3}>
      <Paper variant="outlined" sx={{ p: { xs: 3, md: 5 } }}>
        <Box
          sx={{
            color: item.color,
            mb: 2,
            display: 'inline-flex'
          }}
        >
          {item.icon}
        </Box>

        <Typography variant="h4" gutterBottom>
          {item.title}
        </Typography>

        <Typography color="text.secondary" sx={{ mb: 2 }}>
          {item.description}
        </Typography>

        <Chip label="Frontend preview" variant="outlined" />
      </Paper>

      <Paper variant="outlined" sx={{ p: 4 }}>
        <Typography variant="h6" gutterBottom>
          {item.title} workspace
        </Typography>

        <Typography color="text.secondary">
          This section is ready for its dedicated interface.
          Live content and backend integration will be added
          during the next development phases.
        </Typography>
      </Paper>

      <Button
        component={RouterLink}
        to="/"
        startIcon={<Home />}
        sx={{ alignSelf: 'flex-start' }}
      >
        Back to homepage
      </Button>
    </Stack>
  );
}

function NotFoundPage() {
  return (
    <Paper sx={{ p: 5 }}>
      <Typography variant="h4" gutterBottom>
        Page not found
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 2 }}>
        The requested page does not exist.
      </Typography>
      <Button component={RouterLink} to="/">
        Return home
      </Button>
    </Paper>
  );
}

function Layout() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const location = useLocation();


  const navigation = [
    { title: 'Home', path: '/', icon: <Home /> },
    ...modules
  ];

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <AppBar position="sticky" color="inherit" elevation={0}>
        <Toolbar sx={{ borderBottom: '1px solid #e5eaf2', gap: 2 }}>
          <IconButton
            edge="start"
            aria-label="Open navigation"
            onClick={() => setDrawerOpen(true)}
            sx={{ display: { md: 'none' } }}
          >
            <MenuIcon />
          </IconButton>

          <Typography
            component={RouterLink}
            to="/"
            variant="h6"
            sx={{
              fontWeight: 900,
              color: 'primary.main',
              textDecoration: 'none',
              whiteSpace: 'nowrap'
            }}
          >
            GIZE TECH
          </Typography>

          <Box sx={{ flexGrow: 1 }} />

          <Stack
            direction="row"
            spacing={0.5}
            sx={{ display: { xs: 'none', md: 'flex' } }}
          >
            {navigation.slice(0, 6).map((item) => (
              <Button
                key={item.path}
                component={RouterLink}
                to={item.path}
                color={
                  location.pathname === item.path
                    ? 'primary'
                    : 'inherit'
                }
                size="small"
              >
                {item.title}
              </Button>
            ))}
          </Stack>

          <IconButton
            aria-label="Explore services"
            onClick={() => setDrawerOpen(true)}
          >
            <Search />
          </IconButton>

          <PublicAccountMenu />
          <Button
            variant="outlined"
            size="small"
            onClick={() => setDrawerOpen(true)}
          >
            All services
          </Button>
        </Toolbar>
      </AppBar>

      <Drawer
        anchor="left"
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
      >
        <Box sx={{ width: 280, p: 2 }}>
          <Typography
            variant="h6"
            color="primary"
            sx={{ p: 2, fontWeight: 800 }}
          >
            GIZE TECH
          </Typography>

          <Divider sx={{ mb: 2 }} />

          <List>
            {navigation.map((item) => (
              <ListItemButton
                key={item.path}
                component={RouterLink}
                to={item.path}
                selected={location.pathname === item.path}
                onClick={() => setDrawerOpen(false)}
                sx={{ borderRadius: 2, mb: 0.5 }}
              >
                <ListItemIcon>{item.icon}</ListItemIcon>
                <ListItemText primary={item.title} />
              </ListItemButton>
            ))}
          </List>
        </Box>
      </Drawer>

      <Container
        maxWidth="lg"
        component="main"
        sx={{ py: 5, flexGrow: 1 }}
      >
        <Suspense
          fallback={
            <Box sx={{ py: 6, textAlign: 'center' }}>
              <Typography color="text.secondary">
                Loading Gize Tech content...
              </Typography>
            </Box>
          }
        >
          <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<AuthPage mode="login" />} />
          <Route path="/register" element={<AuthPage mode="register" />} />
          <Route path="/account" element={<ProtectedRoute><AccountPage /></ProtectedRoute>} />
          <Route path="/news" element={<NewsPage />} />
          <Route path="/news/:id" element={<NewsDetailPage />} />
          <Route path="/sport" element={<SportPage />} />
      <Route path="/sport/match/:id" element={<MatchDetailPage />} />
      <Route path="/sport/articles/:id" element={<SportArticlePage />} />
      <Route path="/entertainment" element={<EntertainmentPage />} />
      <Route path="/entertainment/:id" element={<EntertainmentDetailPage />} />
      <Route path="/digital-services" element={<DigitalServicesPage />} />
      <Route path="/digital-services/:id" element={<DigitalServiceDetailPage />} />
      <Route path="/training" element={<TrainingPage />} />
      <Route path="/training/:id" element={<TrainingDetailPage />} />
      <Route path="/promotions" element={<PromotionPage />} />
      <Route path="/promotions/:id" element={<PromotionDetailPage />} />
      <Route path="/marketplace" element={<MarketplacePage />} />
      <Route path="/marketplace/:id" element={<MarketplaceDetailPage />} />
      <Route path="/ai-assistant" element={<AiAssistantPage />} />
      <Route path="/:slug" element={<ModulePage />} />
          <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </Container>

      <Box
        component="footer"
        sx={{
          py: 3,
          borderTop: '1px solid #e5eaf2',
          bgcolor: 'white'
        }}
      >
        <Container maxWidth="lg">
          <Typography variant="body2" color="text.secondary">
            Gize Tech — Digital services and experiences
          </Typography>
        </Container>
      </Box>
    </Box>
  );
}

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/admin/*" element={<AdminRoutes />} />
            <Route path="/*" element={<Layout />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </ThemeProvider>
  );
}