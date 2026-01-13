import { memo } from 'react';
import './Loading.css';

interface LoadingProps {
  message?: string;
}

/**
 * Loading spinner with accessible status announcement.
 * Memoized since it rarely changes.
 */
export const Loading = memo(function Loading({ message = 'Loading...' }: LoadingProps) {
  return (
    <div className="loading" role="status" aria-live="polite" aria-busy="true">
      <div className="loading__spinner" aria-hidden="true">
        <div className="loading__spinner-ring" />
      </div>
      <p className="loading__message">{message}</p>
    </div>
  );
});
