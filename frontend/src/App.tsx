import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';

// Layouts
const MainLayout = React.lazy(() => import('./components/layouts/MainLayout'));
const DashboardLayout = React.lazy(() => import('./components/layouts/DashboardLayout'));
const EditorLayout = React.lazy(() => import('./components/layouts/EditorLayout'));

// Pages
const LandingPage = React.lazy(() => import('./pages/LandingPage'));
const LoginPage = React.lazy(() => import('./pages/LoginPage'));
const RegisterPage = React.lazy(() => import('./pages/RegisterPage'));
const DashboardPage = React.lazy(() => import('./pages/DashboardPage'));
const PromptInputPage = React.lazy(() => import('./pages/PromptInputPage'));
const LoadingScreenPage = React.lazy(() => import('./pages/LoadingScreenPage'));
const ConceptReviewPage = React.lazy(() => import('./pages/ConceptReviewPage'));
const SlideEditorPage = React.lazy(() => import('./pages/SlideEditorPage'));
const ProUpgradePage = React.lazy(() => import('./pages/ProUpgradePage'));
const ProfilePage = React.lazy(() => import('./pages/ProfilePage'));
const SettingsPage = React.lazy(() => import('./pages/SettingsPage'));
const TemplatesPage = React.lazy(() => import('./pages/TemplatesPage'));
const NotFoundPage = React.lazy(() => import('./pages/NotFoundPage'));

import { ProtectedRoute, PublicRoute } from './components/auth/AuthGuard';

const PageTransition = ({ children }: { children: React.ReactNode }) => {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 1.02 }}
      transition={{ duration: 0.3 }}
      className="h-full w-full"
    >
      {children}
    </motion.div>
  );
};

const AnimatedRoutes = () => {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        {/* Public Routes - Only accessible when NOT logged in */}
        <Route element={<PublicRoute />}>
          <Route element={<MainLayout />}>
            <Route path="/" element={<PageTransition><LandingPage /></PageTransition>} />
            <Route path="/login" element={<PageTransition><LoginPage /></PageTransition>} />
            <Route path="/register" element={<PageTransition><RegisterPage /></PageTransition>} />
          </Route>
        </Route>

        {/* Protected Dashboard Routes */}
        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>
            <Route path="/dashboard" element={<PageTransition><DashboardPage /></PageTransition>} />
            <Route path="/templates" element={<PageTransition><TemplatesPage /></PageTransition>} />
            <Route path="/create" element={<PageTransition><PromptInputPage /></PageTransition>} />
            <Route path="/pro" element={<PageTransition><ProUpgradePage /></PageTransition>} />
            <Route path="/profile" element={<PageTransition><ProfilePage /></PageTransition>} />
            <Route path="/settings" element={<PageTransition><SettingsPage /></PageTransition>} />
          </Route>

          {/* Editor flow routes */}
          <Route element={<EditorLayout />}>
            <Route path="/generating" element={<PageTransition><LoadingScreenPage /></PageTransition>} />
            <Route path="/review" element={<PageTransition><ConceptReviewPage /></PageTransition>} />
            <Route path="/editor/:id" element={<PageTransition><SlideEditorPage /></PageTransition>} />
          </Route>
        </Route>

        {/* 404 Route */}
        <Route path="*" element={<PageTransition><NotFoundPage /></PageTransition>} />
      </Routes>
    </AnimatePresence>
  );
};

function App() {
  return (
    <Router>
      <React.Suspense fallback={<div className="min-h-screen bg-background flex items-center justify-center text-white"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div></div>}>
        <AnimatedRoutes />
      </React.Suspense>
    </Router>
  );
}

export default App;
