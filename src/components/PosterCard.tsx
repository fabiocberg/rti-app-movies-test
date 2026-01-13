import { memo, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { buildPosterUrl, type Movie } from '../api/tmdb';
import './PosterCard.css';

interface PosterCardProps {
  movie: Movie;
}

/**
 * Movie poster card component with optimized image loading.
 * Memoized to prevent unnecessary re-renders when parent updates.
 */
export const PosterCard = memo(function PosterCard({ movie }: PosterCardProps) {
  const [imageState, setImageState] = useState<'loading' | 'loaded' | 'error'>('loading');
  const posterUrl = buildPosterUrl(movie.poster_path, 'w342');

  const handleImageLoad = useCallback(() => {
    setImageState('loaded');
  }, []);

  const handleImageError = useCallback(() => {
    setImageState('error');
  }, []);

  return (
    <Link
      to={`/movie/${movie.id}`}
      className="poster-card"
      aria-label={`View details for ${movie.title}`}
    >
      <div className="poster-card__image-container">
        {/* Skeleton loader shown while image is loading */}
        {imageState === 'loading' && posterUrl && (
          <div className="poster-card__skeleton" aria-hidden="true">
            <div className="poster-card__skeleton-shimmer" />
          </div>
        )}

        {/* Actual image */}
        {posterUrl && imageState !== 'error' && (
          <img
            src={posterUrl}
            alt={movie.title}
            className={`poster-card__image ${imageState === 'loaded' ? 'poster-card__image--loaded' : ''}`}
            loading="lazy"
            decoding="async"
            onLoad={handleImageLoad}
            onError={handleImageError}
          />
        )}

        {/* Placeholder for missing or failed images */}
        {(!posterUrl || imageState === 'error') && (
          <div className="poster-card__placeholder">
            <svg
              width="48"
              height="48"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              aria-hidden="true"
            >
              <rect x="2" y="2" width="20" height="20" rx="2" />
              <circle cx="8.5" cy="8.5" r="1.5" />
              <path d="M21 15l-5-5L5 21" />
            </svg>
            <span className="poster-card__placeholder-text">No Image</span>
          </div>
        )}
      </div>
    </Link>
  );
});
