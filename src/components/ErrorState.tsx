import { memo } from 'react';
import './ErrorState.css';

interface ErrorStateProps {
  message: string;
  isApiKeyError?: boolean;
  onRetry?: () => void;
}

/**
 * Error display component with accessible alert role.
 * Shows API key setup instructions when applicable.
 */
export const ErrorState = memo(function ErrorState({
  message,
  isApiKeyError = false,
  onRetry
}: ErrorStateProps) {
  return (
    <div className="error-state" role="alert" aria-live="assertive">
      <div className="error-state__icon" aria-hidden="true">
        {isApiKeyError ? (
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
            <polyline points="10 17 15 12 10 7" />
            <line x1="15" y1="12" x2="3" y2="12" />
          </svg>
        ) : (
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
        )}
      </div>
      <h2 className="error-state__title">
        {isApiKeyError ? 'API Key Required' : 'Something went wrong'}
      </h2>
      <p className="error-state__message">{message}</p>
      {isApiKeyError && (
        <div className="error-state__instructions">
          <p>To fix this:</p>
          <ol>
            <li>Copy <code>.env.example</code> to <code>.env</code></li>
            <li>Get an API key from <a href="https://www.themoviedb.org/settings/api" target="_blank" rel="noopener noreferrer">themoviedb.org</a></li>
            <li>Add your key to <code>VITE_TMDB_API_KEY</code> in <code>.env</code></li>
            <li>Restart the dev server</li>
          </ol>
        </div>
      )}
      {onRetry && !isApiKeyError && (
        <button
          className="error-state__retry-btn"
          onClick={onRetry}
          type="button"
        >
          Try Again
        </button>
      )}
    </div>
  );
});
