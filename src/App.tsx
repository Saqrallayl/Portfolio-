import React from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { PortfolioProvider } from './context/PortfolioContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { DemoModal } from './components/DemoModal';
import { StudioChatDrawer } from './components/StudioChatDrawer';
import { MotionBlock } from './components/MotionPrimitives';
import { ROUTE_CONTAINER_VARIANTS } from './utils/motion';
import { HomePage } from './pages/HomePage';
import { WorkPage } from './pages/WorkPage';
import { ProjectDetailPage } from './pages/ProjectDetailPage';
import { LabPage } from './pages/LabPage';
import { AboutPage } from './pages/AboutPage';
import { NowPage } from './pages/NowPage';
import { ContactPage } from './pages/ContactPage';
import { AdminPage } from './pages/AdminPage';

const AnimatedRoutes: React.FC = () => {
  const location = useLocation();

  return (
    <AnimatePresence
      mode="wait"
      initial={false}
      onExitComplete={() => {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }}
    >
      <motion.div
        key={location.pathname}
        data-testid="route-transition-container"
        variants={ROUTE_CONTAINER_VARIANTS}
        initial="initial"
        animate="enter"
        exit="exit"
        className="flex-1 flex flex-col"
      >
        <div className="flex-1">
          <Routes location={location}>
            <Route path="/" element={<HomePage />} />
            <Route path="/work" element={<WorkPage />} />
            <Route path="/work/:slug" element={<ProjectDetailPage />} />
            <Route path="/lab" element={<LabPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/now" element={<NowPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
        <MotionBlock>
          <Footer />
        </MotionBlock>
      </motion.div>
    </AnimatePresence>
  );
};

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <PortfolioProvider>
        <BrowserRouter>
          <div className="min-h-screen flex flex-col">
            <Navbar />
            <AnimatedRoutes />
            <DemoModal />
            <StudioChatDrawer />
          </div>
        </BrowserRouter>
      </PortfolioProvider>
    </MotionConfig>
  );
}

