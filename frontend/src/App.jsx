import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import Header from './components/Header.jsx';
import HomePage from './pages/HomePage.jsx';
import AdminArea from './pages/AdminArea.jsx';
import { AboutPage, ContactPage, EventDetailPage, EventsPage, GalleryPage, LegalPage, NewsDetailPage, NewsPage, ResourcesPage } from './pages/ContentPages.jsx';

function useIsAdminPath() { return useLocation().pathname.startsWith('/admin'); }

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

export default function App() {
  return <>
    <ScrollToTop />
    {!useIsAdminPath() && <Header />}
    <Routes>
      <Route path="/admin/*" element={<AdminArea />} />
      <Route path="/" element={<HomePage />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/events" element={<EventsPage />} />
      <Route path="/events/:id" element={<EventDetailPage />} />
      <Route path="/news" element={<NewsPage />} />
      <Route path="/news/:id" element={<NewsDetailPage />} />
      <Route path="/gallery" element={<GalleryPage />} />
      <Route path="/resources" element={<ResourcesPage />} />
      <Route path="/contact" element={<ContactPage />} />
      <Route path="/privacy" element={<LegalPage title="Privacy Policy" contentKey="privacy_policy" />} />
      <Route path="/cookies" element={<LegalPage title="Cookie Policy" contentKey="cookie_policy" />} />
      <Route path="/terms" element={<LegalPage title="Terms & Conditions" contentKey="terms_and_conditions" />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  </>;
}
