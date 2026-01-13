import { useState, useCallback } from 'react';
import { Header, PosterGrid, Loading, ErrorState, SegmentedControl } from '../components';
import { useMovies } from '../hooks/useMovies';
import type { MovieCategory } from '../api/tmdb';
import './DiscoveryPage.css';

export function DiscoveryPage() {
  const [category, setCategory] = useState<MovieCategory>('popular');
  const { movies, loading, error, isApiKeyError, refetch } = useMovies(category);

  // Memoize the category change handler to prevent unnecessary re-renders
  const handleCategoryChange = useCallback((newCategory: MovieCategory) => {
    setCategory(newCategory);
  }, []);

  const title = category === 'popular' ? 'Pop Movies' : 'Top Rated';

  return (
    <div className="discovery-page">
      {/* Skip link for accessibility */}
      <a href="#movie-grid" className="skip-link">
        Skip to movies
      </a>

      <Header title={title} />
      <SegmentedControl value={category} onChange={handleCategoryChange} />

      <main
        id="movie-grid"
        className="discovery-page__content"
        tabIndex={-1}
        aria-live="polite"
      >
        {loading && <Loading message="Loading movies..." />}
        {error && (
          <ErrorState
            message={error}
            isApiKeyError={isApiKeyError}
            onRetry={refetch}
          />
        )}
        {!loading && !error && <PosterGrid movies={movies} />}
      </main>
    </div>
  );
}
