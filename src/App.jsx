import { lazy } from 'react';
import { Route, Routes } from 'react-router';
import { useEffect } from 'react';
import { markReady } from './lib/preloader.js';
import AppLayout from './layout/AppLayout.jsx';
import RootLayout from './layout/RootLayout.jsx';
import AeroBackground from './components/AeroBackground.jsx';
import AboutPlaceholder from './components/AboutPlaceholder.jsx';
import HomePage from './pages/HomePage.jsx';

// Service routes are separate chunks: the homepage never downloads them, and a service page never downloads another service's animation.
const ServiceShell = lazy(() => import('./routes/ServiceShell.jsx'));
const ServicesIndex = lazy(() => import('./routes/ServicesIndex.jsx'));
const ServiceDetail = lazy(() => import('./routes/ServiceDetail.jsx'));
const NotFound = lazy(() => import('./routes/NotFound.jsx'));

// smallest possible stand-in for the /about page until it is designed (kept as it was: no header or footer)
function AboutStandIn() {
  useEffect(() => { markReady('react'); markReady('earth'); }, []);
  return <AppLayout background={<AeroBackground />}><AboutPlaceholder /></AppLayout>;
}

export default function App() {
  return (
    <Routes>
      <Route path="/about" element={<AboutStandIn />} />
      <Route element={<RootLayout />}>
        <Route index element={<HomePage />} />
        <Route path="services" element={<ServiceShell />}>
          <Route index element={<ServicesIndex />} />
          <Route path=":slug" element={<ServiceDetail />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
