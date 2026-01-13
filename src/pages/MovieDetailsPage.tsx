import { useParams, useNavigate } from 'react-router-dom';
import { Header, Loading, ErrorState } from '../components';
import { useMovieDetails } from '../hooks/useMovies';
import {
  buildPosterUrl,
  buildYouTubeUrl,
  getReleaseYear,
  formatRuntime,
  formatRating,
  getTrailers
} from '../api/tmdb';
import './MovieDetailsPage.css';

export function MovieDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const movieId = parseInt(id || '0', 10);

  const { movie, videos, loading, error, isApiKeyError } = useMovieDetails(movieId);

  if (!id || isNaN(movieId)) {
    return (
      <div className="details-page">
        <Header title="Movie details" showBack variant="light" />
        <ErrorState message="Invalid movie ID" />
      </div>
    );
  }

  if (loading) {
    return (
      <div className="details-page">
        <Header title="Movie details" showBack variant="light" />
        <div className="details-page__loading">
          <Loading message="Loading movie details..." />
        </div>
      </div>
    );
  }

  if (error || !movie) {
    return (
      <div className="details-page">
        <Header title="Movie details" showBack variant="light" />
        <ErrorState
          message={error || 'Movie not found'}
          isApiKeyError={isApiKeyError}
          onRetry={() => navigate(0)}
        />
      </div>
    );
  }

  const posterUrl = buildPosterUrl(movie.poster_path, 'w342');
  const trailers = videos ? getTrailers(videos) : [];

  return (
    <div className="details-page">
      <Header title="Movie details" showBack variant="light" />

      {/* Title Banner */}
      <div className="details-page__banner">
        <h1 className="details-page__title">{movie.original_title}</h1>
      </div>

      {/* Main Content */}
      <main className="details-page__content">
        {/* Movie Info Section */}
        <section className="details-page__info">
          <div className="details-page__poster">
            {posterUrl ? (
              <img src={posterUrl} alt={movie.title} />
            ) : (
              <div className="details-page__poster-placeholder">
                <span>No Image</span>
              </div>
            )}
          </div>

          <div className="details-page__meta">
            <div className="details-page__year-runtime">
              <span className="details-page__year">{getReleaseYear(movie.release_date)}</span>
              {movie.runtime && (
                <span className="details-page__runtime">{formatRuntime(movie.runtime)}</span>
              )}
            </div>

            <div className="details-page__rating">
              <span className="details-page__rating-value">{formatRating(movie.vote_average)}</span>
            </div>

            <button className="details-page__favorite-btn">
              Add to Favorite
            </button>
          </div>
        </section>

        {/* Overview Section */}
        <section className="details-page__overview">
          <p>{movie.overview || 'No overview available.'}</p>
        </section>

        {/* Trailers Section */}
        {trailers.length > 0 && (
          <section className="details-page__trailers">
            <h2 className="details-page__section-title">TRAILERS</h2>
            <ul className="details-page__trailer-list">
              {trailers.map((trailer, index) => (
                <li key={trailer.id} className="details-page__trailer-item">
                  <a
                    href={buildYouTubeUrl(trailer.key)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="details-page__trailer-link"
                  >
                    <span className="details-page__play-icon">
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="12" cy="12" r="10" />
                        <polygon points="10,8 16,12 10,16" fill="currentColor" stroke="none" />
                      </svg>
                    </span>
                    <span className="details-page__trailer-name">
                      {trailer.name || `Play trailer ${index + 1}`}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>
    </div>
  );
}
