import { useState, useEffect, useCallback, useRef } from 'react';
import {
  fetchMovies,
  fetchMovieDetails,
  fetchMovieVideos,
  ApiKeyError,
  ApiError,
  type Movie,
  type MovieDetails,
  type VideoResponse,
  type MovieCategory
} from '../api/tmdb';

interface UseMoviesResult {
  movies: Movie[];
  loading: boolean;
  error: string | null;
  isApiKeyError: boolean;
  refetch: () => void;
}

interface UseMovieDetailsResult {
  movie: MovieDetails | null;
  videos: VideoResponse | null;
  loading: boolean;
  error: string | null;
  isApiKeyError: boolean;
  refetch: () => void;
}

/**
 * Handles error classification and returns appropriate error state
 */
function handleError(err: unknown): { message: string; isApiKeyError: boolean } {
  if (err instanceof ApiKeyError) {
    return { message: err.message, isApiKeyError: true };
  }
  if (err instanceof ApiError) {
    return { message: err.message, isApiKeyError: false };
  }
  if (err instanceof Error && err.name === 'AbortError') {
    // Don't treat abort as an error - it's intentional cleanup
    return { message: '', isApiKeyError: false };
  }
  return { message: 'An unexpected error occurred. Please try again.', isApiKeyError: false };
}

/**
 * Hook for fetching movie list by category
 * Includes proper cleanup with AbortController to prevent memory leaks
 */
export function useMovies(category: MovieCategory): UseMoviesResult {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isApiKeyError, setIsApiKeyError] = useState(false);

  // Track if component is mounted to prevent state updates after unmount
  const isMountedRef = useRef(true);
  // Store abort controller ref for cleanup
  const abortControllerRef = useRef<AbortController | null>(null);

  const fetchData = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setError(null);
    setIsApiKeyError(false);

    try {
      const response = await fetchMovies(category, 1, { signal });
      // Only update state if still mounted
      if (isMountedRef.current) {
        setMovies(response.results);
      }
    } catch (err) {
      // Only update state if still mounted and not aborted
      if (isMountedRef.current) {
        const { message, isApiKeyError: isKeyError } = handleError(err);
        if (message) {
          setError(message);
          setIsApiKeyError(isKeyError);
        }
      }
    } finally {
      if (isMountedRef.current) {
        setLoading(false);
      }
    }
  }, [category]);

  useEffect(() => {
    isMountedRef.current = true;

    // Abort any in-flight request before starting new one
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;

    fetchData(controller.signal);

    return () => {
      isMountedRef.current = false;
      controller.abort();
    };
  }, [fetchData]);

  // Manual refetch function (creates new abort controller)
  const refetch = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;
    fetchData(controller.signal);
  }, [fetchData]);

  return { movies, loading, error, isApiKeyError, refetch };
}

/**
 * Hook for fetching movie details and videos
 * Fetches both in parallel for optimal performance
 */
export function useMovieDetails(movieId: number): UseMovieDetailsResult {
  const [movie, setMovie] = useState<MovieDetails | null>(null);
  const [videos, setVideos] = useState<VideoResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isApiKeyError, setIsApiKeyError] = useState(false);

  const isMountedRef = useRef(true);
  const abortControllerRef = useRef<AbortController | null>(null);

  const fetchData = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setError(null);
    setIsApiKeyError(false);

    try {
      // Fetch details and videos in parallel for better performance
      const [movieData, videosData] = await Promise.all([
        fetchMovieDetails(movieId, { signal }),
        fetchMovieVideos(movieId, { signal })
      ]);

      if (isMountedRef.current) {
        setMovie(movieData);
        setVideos(videosData);
      }
    } catch (err) {
      if (isMountedRef.current) {
        const { message, isApiKeyError: isKeyError } = handleError(err);
        if (message) {
          setError(message);
          setIsApiKeyError(isKeyError);
        }
      }
    } finally {
      if (isMountedRef.current) {
        setLoading(false);
      }
    }
  }, [movieId]);

  useEffect(() => {
    isMountedRef.current = true;

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;

    fetchData(controller.signal);

    return () => {
      isMountedRef.current = false;
      controller.abort();
    };
  }, [fetchData]);

  const refetch = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;
    fetchData(controller.signal);
  }, [fetchData]);

  return { movie, videos, loading, error, isApiKeyError, refetch };
}
