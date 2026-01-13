import { memo, useMemo } from 'react';
import { PosterCard } from './PosterCard';
import type { Movie } from '../api/tmdb';
import './PosterGrid.css';

interface PosterGridProps {
  movies: Movie[];
}

/**
 * Grid layout for movie posters.
 * Memoized to prevent re-renders when movies array reference is stable.
 */
export const PosterGrid = memo(function PosterGrid({ movies }: PosterGridProps) {
  // Memoize the rendered cards to avoid recreation on every render
  const movieCards = useMemo(() => {
    return movies.map((movie) => (
      <PosterCard key={movie.id} movie={movie} />
    ));
  }, [movies]);

  if (movies.length === 0) {
    return (
      <div className="poster-grid__empty" role="status">
        <p>No movies found</p>
      </div>
    );
  }

  return (
    <div
      className="poster-grid"
      role="list"
      aria-label="Movie posters"
    >
      {movieCards}
    </div>
  );
});
