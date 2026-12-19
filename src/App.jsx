import { lazy } from 'react';
import { Route, Routes } from 'react-router';
import RootLayout from './layout/RootLayout.jsx';
import HomePage from './pages/HomePage.jsx';

// Service routes are separate chunks: the homepage never downloads them, and a service page never downloads another service's animation.
const ServiceShell = lazy(() => import('./routes/ServiceShell.jsx'));
const ServicesIndex = lazy(() => import('./routes/ServicesIndex.jsx'));
const ServiceDetail = lazy(() => import('./routes/ServiceDetail.jsx'));
const About = lazy(() => import('./routes/About.jsx'));
const Blog = lazy(() => import('./routes/Blog.jsx'));
const BlogArticle = lazy(() => import('./routes/BlogArticle.jsx'));
const NotFound = lazy(() => import('./routes/NotFound.jsx'));

export default function App() {
  return (
    <Routes>
      <Route element={<RootLayout />}>
        <Route index element={<HomePage />} />
        <Route path="about" element={<About />} />
        <Route path="services" element={<ServiceShell />}>
          <Route index element={<ServicesIndex />} />
          <Route path=":slug" element={<ServiceDetail />} />
        </Route>
        <Route path="blog">
          <Route index element={<Blog />} />
          <Route path=":slug" element={<BlogArticle />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
