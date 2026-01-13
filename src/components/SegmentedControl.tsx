import { memo, useCallback } from 'react';
import type { MovieCategory } from '../api/tmdb';
import './SegmentedControl.css';

interface SegmentedControlProps {
  value: MovieCategory;
  onChange: (value: MovieCategory) => void;
}

/**
 * Accessible segmented control for switching between movie categories.
 * Implements proper ARIA tablist pattern.
 */
export const SegmentedControl = memo(function SegmentedControl({
  value,
  onChange
}: SegmentedControlProps) {
  const handlePopularClick = useCallback(() => {
    onChange('popular');
  }, [onChange]);

  const handleTopRatedClick = useCallback(() => {
    onChange('top_rated');
  }, [onChange]);

  return (
    <div
      className="segmented-control"
      role="tablist"
      aria-label="Movie category"
    >
      <button
        className={`segmented-control__btn ${value === 'popular' ? 'segmented-control__btn--active' : ''}`}
        role="tab"
        aria-selected={value === 'popular'}
        aria-controls="movie-grid"
        tabIndex={value === 'popular' ? 0 : -1}
        onClick={handlePopularClick}
        type="button"
      >
        Popular
      </button>
      <button
        className={`segmented-control__btn ${value === 'top_rated' ? 'segmented-control__btn--active' : ''}`}
        role="tab"
        aria-selected={value === 'top_rated'}
        aria-controls="movie-grid"
        tabIndex={value === 'top_rated' ? 0 : -1}
        onClick={handleTopRatedClick}
        type="button"
      >
        Top Rated
      </button>
    </div>
  );
});
