import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { DiscoveryPage, MovieDetailsPage } from '../pages';

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<DiscoveryPage />} />
        <Route path="/movie/:id" element={<MovieDetailsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
