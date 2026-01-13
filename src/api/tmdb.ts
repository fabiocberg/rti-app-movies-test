/**
 * TMDB API Client
 * Handles all interactions with TheMovieDB API
 */

import type {
  Movie,
  MovieListResponse,
  MovieDetails,
  VideoResponse,
  MovieCategory,
  TMDBError
} from './types';

const API_BASE_URL = 'https://api.themoviedb.org/3';
const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p';

export type ImageSize = 'w92' | 'w154' | 'w185' | 'w342' | 'w500' | 'w780' | 'original';

// =============================================================================
// Cache Implementation
// =============================================================================

interface CacheEntry<T> {
  data: T;
  timestamp: number;
}

const cache = new Map<string, CacheEntry<unknown>>();
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

function getCached<T>(key: string): T | null {
  const entry = cache.get(key);
  if (!entry) return null;

  if (Date.now() - entry.timestamp > CACHE_TTL) {
    cache.delete(key);
    return null;
  }

  return entry.data as T;
}

function setCache<T>(key: string, data: T): void {
  cache.set(key, { data, timestamp: Date.now() });
}

/** Clear all cached data - useful for testing or forced refresh */
export function clearCache(): void {
  cache.clear();
}

// =============================================================================
// Error Classes
// =============================================================================

/**
 * Custom error class for API key issues
 */
export class ApiKeyError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ApiKeyError';
  }
}

/**
 * Custom error class for API errors
 */
export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

// =============================================================================
// API Key Management
// =============================================================================

/**
 * Get the API key from environment variables
 */
function getApiKey(): string {
  const apiKey = import.meta.env.VITE_TMDB_API_KEY;
  if (!apiKey || apiKey === 'your_api_key_here') {
    throw new ApiKeyError('TMDB API key is not configured. Please set VITE_TMDB_API_KEY in your .env file.');
  }
  return apiKey;
}

// =============================================================================
// URL Builders
// =============================================================================

/**
 * Build the full URL for a poster image
 * @param posterPath - The poster path from the API (e.g., "/nBNZadXqJSdt05SHLqgT0HuC5Gm.jpg")
 * @param size - The image size (default: w185 for mobile)
 */
export function buildPosterUrl(posterPath: string | null, size: ImageSize = 'w185'): string | null {
  if (!posterPath || posterPath === '') return null;
  return `${IMAGE_BASE_URL}/${size}${posterPath}`;
}

/**
 * Build the full URL for a backdrop image
 */
export function buildBackdropUrl(backdropPath: string | null, size: ImageSize = 'w780'): string | null {
  if (!backdropPath) return null;
  return `${IMAGE_BASE_URL}/${size}${backdropPath}`;
}

/**
 * Build YouTube video URL
 */
export function buildYouTubeUrl(videoKey: string): string {
  return `https://www.youtube.com/watch?v=${videoKey}`;
}

// =============================================================================
// Fetch Functions
// =============================================================================

interface FetchOptions {
  signal?: AbortSignal;
  skipCache?: boolean;
}

/**
 * Generic fetch wrapper with error handling, caching, and abort support
 */
async function fetchFromApi<T>(
  endpoint: string,
  options: FetchOptions = {}
): Promise<T> {
  const { signal, skipCache = false } = options;
  const cacheKey = endpoint;

  // Check cache first (unless skipCache is true)
  if (!skipCache) {
    const cached = getCached<T>(cacheKey);
    if (cached) return cached;
  }

  const apiKey = getApiKey();
  const url = `${API_BASE_URL}${endpoint}${endpoint.includes('?') ? '&' : '?'}api_key=${apiKey}`;

  const response = await fetch(url, { signal });

  if (!response.ok) {
    const errorData = await response.json() as TMDBError;

    if (response.status === 401) {
      throw new ApiKeyError('Invalid API key. Please check your VITE_TMDB_API_KEY in .env file.');
    }

    throw new ApiError(
      errorData.status_message || `API error: ${response.status}`,
      response.status
    );
  }

  const data = await response.json() as T;

  // Cache the successful response
  setCache(cacheKey, data);

  return data;
}

/**
 * Fetch popular movies
 */
export async function fetchPopularMovies(
  page: number = 1,
  options?: FetchOptions
): Promise<MovieListResponse> {
  return fetchFromApi<MovieListResponse>(`/movie/popular?page=${page}`, options);
}

/**
 * Fetch top rated movies
 */
export async function fetchTopRatedMovies(
  page: number = 1,
  options?: FetchOptions
): Promise<MovieListResponse> {
  return fetchFromApi<MovieListResponse>(`/movie/top_rated?page=${page}`, options);
}

/**
 * Fetch movies by category
 */
export async function fetchMovies(
  category: MovieCategory,
  page: number = 1,
  options?: FetchOptions
): Promise<MovieListResponse> {
  if (category === 'popular') {
    return fetchPopularMovies(page, options);
  }
  return fetchTopRatedMovies(page, options);
}

/**
 * Fetch movie details by ID
 */
export async function fetchMovieDetails(
  movieId: number,
  options?: FetchOptions
): Promise<MovieDetails> {
  return fetchFromApi<MovieDetails>(`/movie/${movieId}`, options);
}

/**
 * Fetch movie videos (trailers, etc.)
 */
export async function fetchMovieVideos(
  movieId: number,
  options?: FetchOptions
): Promise<VideoResponse> {
  return fetchFromApi<VideoResponse>(`/movie/${movieId}/videos`, options);
}

// =============================================================================
// Helper Functions
// =============================================================================

/**
 * Get trailers from video results
 */
export function getTrailers(videos: VideoResponse): VideoResponse['results'] {
  return videos.results.filter(
    video => video.site === 'YouTube' && (video.type === 'Trailer' || video.type === 'Teaser')
  );
}

/**
 * Format release date to year
 */
export function getReleaseYear(releaseDate: string): string {
  if (!releaseDate) return 'N/A';
  return releaseDate.split('-')[0];
}

/**
 * Format runtime to hours and minutes
 */
export function formatRuntime(runtime: number | null): string {
  if (!runtime) return 'N/A';
  const hours = Math.floor(runtime / 60);
  const minutes = runtime % 60;
  if (hours === 0) return `${minutes} mins`;
  if (minutes === 0) return `${hours}h`;
  return `${hours}h ${minutes}m`;
}

/**
 * Format vote average to display string
 */
export function formatRating(voteAverage: number): string {
  return `${voteAverage.toFixed(1)}/10`;
}

// Re-export types for convenience
export type { Movie, MovieListResponse, MovieDetails, VideoResponse, MovieCategory };
