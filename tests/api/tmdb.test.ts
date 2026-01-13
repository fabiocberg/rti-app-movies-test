import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  buildPosterUrl,
  buildBackdropUrl,
  fetchPopularMovies,
  fetchTopRatedMovies,
  fetchMovieDetails,
  fetchMovieVideos,
  getTrailers,
  buildYouTubeUrl,
  getReleaseYear,
  formatRuntime,
  formatRating,
  clearCache,
  ApiKeyError,
  ApiError
} from '../../src/api/tmdb';
import type { VideoResponse } from '../../src/api/types';

describe('TMDB API Client', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    clearCache(); // Clear cache between tests
  });

  describe('buildPosterUrl', () => {
    it('should build correct poster URL with default size', () => {
      const result = buildPosterUrl('/abc123.jpg');
      expect(result).toBe('https://image.tmdb.org/t/p/w185/abc123.jpg');
    });

    it('should build correct poster URL with custom size', () => {
      const result = buildPosterUrl('/abc123.jpg', 'w342');
      expect(result).toBe('https://image.tmdb.org/t/p/w342/abc123.jpg');
    });

    it('should return null for null poster path', () => {
      const result = buildPosterUrl(null);
      expect(result).toBeNull();
    });

    it('should handle empty string poster path', () => {
      const result = buildPosterUrl('');
      expect(result).toBeNull();
    });
  });

  describe('buildBackdropUrl', () => {
    it('should build correct backdrop URL with default size', () => {
      const result = buildBackdropUrl('/backdrop.jpg');
      expect(result).toBe('https://image.tmdb.org/t/p/w780/backdrop.jpg');
    });

    it('should return null for null backdrop path', () => {
      const result = buildBackdropUrl(null);
      expect(result).toBeNull();
    });
  });

  describe('buildYouTubeUrl', () => {
    it('should build correct YouTube URL', () => {
      const result = buildYouTubeUrl('dQw4w9WgXcQ');
      expect(result).toBe('https://www.youtube.com/watch?v=dQw4w9WgXcQ');
    });
  });

  describe('getReleaseYear', () => {
    it('should extract year from release date', () => {
      expect(getReleaseYear('2024-03-15')).toBe('2024');
      expect(getReleaseYear('2015-07-22')).toBe('2015');
    });

    it('should return N/A for empty date', () => {
      expect(getReleaseYear('')).toBe('N/A');
    });

    it('should handle year-only date', () => {
      expect(getReleaseYear('2024')).toBe('2024');
    });
  });

  describe('formatRuntime', () => {
    it('should format runtime correctly', () => {
      expect(formatRuntime(125)).toBe('2h 5m');
      expect(formatRuntime(95)).toBe('1h 35m');
      expect(formatRuntime(45)).toBe('45 mins');
      expect(formatRuntime(60)).toBe('1h');
      expect(formatRuntime(120)).toBe('2h');
    });

    it('should return N/A for null runtime', () => {
      expect(formatRuntime(null)).toBe('N/A');
    });

    it('should return N/A for zero runtime', () => {
      expect(formatRuntime(0)).toBe('N/A');
    });
  });

  describe('formatRating', () => {
    it('should format rating to one decimal place', () => {
      expect(formatRating(8.123)).toBe('8.1/10');
      expect(formatRating(7.0)).toBe('7.0/10');
      expect(formatRating(8.5)).toBe('8.5/10');
    });

    it('should handle edge case ratings', () => {
      expect(formatRating(0)).toBe('0.0/10');
      expect(formatRating(10)).toBe('10.0/10');
    });
  });

  describe('getTrailers', () => {
    it('should filter YouTube trailers', () => {
      const videos: VideoResponse = {
        id: 1,
        results: [
          { id: '1', key: 'abc', name: 'Trailer 1', site: 'YouTube', type: 'Trailer', size: 1080, official: true, published_at: '' },
          { id: '2', key: 'def', name: 'Teaser', site: 'YouTube', type: 'Teaser', size: 1080, official: true, published_at: '' },
          { id: '3', key: 'ghi', name: 'Clip', site: 'YouTube', type: 'Clip', size: 1080, official: true, published_at: '' },
          { id: '4', key: 'jkl', name: 'Vimeo Trailer', site: 'Vimeo', type: 'Trailer', size: 1080, official: true, published_at: '' },
        ]
      };

      const trailers = getTrailers(videos);
      expect(trailers).toHaveLength(2);
      expect(trailers[0].name).toBe('Trailer 1');
      expect(trailers[1].name).toBe('Teaser');
    });

    it('should return empty array when no trailers', () => {
      const videos: VideoResponse = {
        id: 1,
        results: [
          { id: '1', key: 'abc', name: 'Behind the Scenes', site: 'YouTube', type: 'Behind the Scenes', size: 1080, official: true, published_at: '' },
        ]
      };

      const trailers = getTrailers(videos);
      expect(trailers).toHaveLength(0);
    });

    it('should handle empty results array', () => {
      const videos: VideoResponse = { id: 1, results: [] };
      const trailers = getTrailers(videos);
      expect(trailers).toHaveLength(0);
    });
  });

  describe('API fetch functions', () => {
    const mockMovieListResponse = {
      page: 1,
      results: [
        { id: 1, title: 'Movie 1', poster_path: '/poster1.jpg' },
        { id: 2, title: 'Movie 2', poster_path: '/poster2.jpg' }
      ],
      total_pages: 10,
      total_results: 200
    };

    const mockMovieDetails = {
      id: 1,
      title: 'Test Movie',
      original_title: 'Test Movie Original',
      overview: 'A test movie overview',
      poster_path: '/poster.jpg',
      release_date: '2024-01-15',
      vote_average: 8.5,
      runtime: 120
    };

    it('should fetch popular movies', async () => {
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockMovieListResponse)
      } as Response);

      const result = await fetchPopularMovies();

      expect(fetch).toHaveBeenCalledWith(
        expect.stringContaining('/movie/popular'),
        expect.any(Object)
      );
      expect(result.results).toHaveLength(2);
    });

    it('should fetch top rated movies', async () => {
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockMovieListResponse)
      } as Response);

      const result = await fetchTopRatedMovies();

      expect(fetch).toHaveBeenCalledWith(
        expect.stringContaining('/movie/top_rated'),
        expect.any(Object)
      );
      expect(result.results).toHaveLength(2);
    });

    it('should fetch movie details', async () => {
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockMovieDetails)
      } as Response);

      const result = await fetchMovieDetails(1);

      expect(fetch).toHaveBeenCalledWith(
        expect.stringContaining('/movie/1'),
        expect.any(Object)
      );
      expect(result.title).toBe('Test Movie');
    });

    it('should fetch movie videos', async () => {
      const mockVideos = {
        id: 1,
        results: [{ id: '1', key: 'abc', site: 'YouTube', type: 'Trailer' }]
      };

      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockVideos)
      } as Response);

      const result = await fetchMovieVideos(1);

      expect(fetch).toHaveBeenCalledWith(
        expect.stringContaining('/movie/1/videos'),
        expect.any(Object)
      );
      expect(result.results).toHaveLength(1);
    });

    it('should throw ApiKeyError for 401 response', async () => {
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: false,
        status: 401,
        json: () => Promise.resolve({ status_code: 7, status_message: 'Invalid API key' })
      } as Response);

      await expect(fetchPopularMovies()).rejects.toThrow(ApiKeyError);
    });

    it('should throw ApiError for other error responses', async () => {
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: false,
        status: 404,
        json: () => Promise.resolve({ status_code: 34, status_message: 'Resource not found' })
      } as Response);

      await expect(fetchMovieDetails(99999)).rejects.toThrow(ApiError);
    });

    it('should use cache for repeated requests', async () => {
      vi.mocked(fetch).mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(mockMovieListResponse)
      } as Response);

      // First call - should fetch
      await fetchPopularMovies();
      expect(fetch).toHaveBeenCalledTimes(1);

      // Second call - should use cache
      await fetchPopularMovies();
      expect(fetch).toHaveBeenCalledTimes(1); // Still 1, no new fetch
    });

    it('should bypass cache when skipCache is true', async () => {
      vi.mocked(fetch).mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(mockMovieListResponse)
      } as Response);

      // First call - should fetch
      await fetchPopularMovies(1);
      expect(fetch).toHaveBeenCalledTimes(1);

      // Second call with skipCache - should fetch again
      await fetchPopularMovies(1, { skipCache: true });
      expect(fetch).toHaveBeenCalledTimes(2);
    });

    it('should pass abort signal to fetch', async () => {
      const controller = new AbortController();

      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockMovieListResponse)
      } as Response);

      await fetchPopularMovies(1, { signal: controller.signal });

      expect(fetch).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({ signal: controller.signal })
      );
    });
  });

  describe('clearCache', () => {
    it('should clear the cache', async () => {
      const mockResponse = {
        page: 1,
        results: [{ id: 1, title: 'Movie 1' }],
        total_pages: 1,
        total_results: 1
      };

      vi.mocked(fetch).mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(mockResponse)
      } as Response);

      // Populate cache
      await fetchPopularMovies();
      expect(fetch).toHaveBeenCalledTimes(1);

      // Clear cache
      clearCache();

      // Should fetch again after cache clear
      await fetchPopularMovies();
      expect(fetch).toHaveBeenCalledTimes(2);
    });
  });
});
