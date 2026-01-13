import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { MovieDetailsPage } from '../../src/pages/MovieDetailsPage';

// Mock the useMovieDetails hook
vi.mock('../../src/hooks/useMovies', () => ({
  useMovieDetails: vi.fn()
}));

import { useMovieDetails } from '../../src/hooks/useMovies';

const mockMovie = {
  id: 1,
  title: 'Chappie',
  original_title: 'Chappie',
  overview: 'Every child comes into the world full of promise, and none more so than chappie: he is gifted, special, a prodigy. Chappie he is a robot.',
  poster_path: '/chappie.jpg',
  backdrop_path: null,
  release_date: '2015-03-06',
  vote_average: 8.1,
  vote_count: 5000,
  popularity: 80,
  adult: false,
  genre_ids: [28, 878],
  original_language: 'en',
  video: false,
  runtime: 120,
  budget: 49000000,
  revenue: 102100000,
  status: 'Released',
  tagline: 'Humanity\'s last hope isn\'t human.',
  homepage: null,
  imdb_id: 'tt1823672',
  genres: [{ id: 28, name: 'Action' }, { id: 878, name: 'Science Fiction' }],
  production_companies: [],
  spoken_languages: []
};

const mockVideos = {
  id: 1,
  results: [
    {
      id: 'v1',
      key: 'dQw4w9WgXcQ',
      name: 'Official Trailer',
      site: 'YouTube',
      type: 'Trailer',
      size: 1080,
      official: true,
      published_at: '2015-01-15'
    },
    {
      id: 'v2',
      key: 'abc123xyz',
      name: 'Teaser',
      site: 'YouTube',
      type: 'Teaser',
      size: 720,
      official: true,
      published_at: '2015-01-10'
    }
  ]
};

function renderWithRouter(movieId: string = '1') {
  return render(
    <MemoryRouter initialEntries={[`/movie/${movieId}`]}>
      <Routes>
        <Route path="/movie/:id" element={<MovieDetailsPage />} />
      </Routes>
    </MemoryRouter>
  );
}

describe('MovieDetailsPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render loading state', () => {
    vi.mocked(useMovieDetails).mockReturnValue({
      movie: null,
      videos: null,
      loading: true,
      error: null,
      isApiKeyError: false
    });

    renderWithRouter();

    expect(screen.getByText('Loading movie details...')).toBeInTheDocument();
  });

  it('should render movie details correctly', async () => {
    vi.mocked(useMovieDetails).mockReturnValue({
      movie: mockMovie,
      videos: mockVideos,
      loading: false,
      error: null,
      isApiKeyError: false
    });

    renderWithRouter();

    await waitFor(() => {
      // Check original title (required field)
      expect(screen.getByText('Chappie')).toBeInTheDocument();

      // Check release year (extracted from release_date)
      expect(screen.getByText('2015')).toBeInTheDocument();

      // Check runtime (120 minutes = 2h with no remaining minutes)
      expect(screen.getByText('2h')).toBeInTheDocument();

      // Check vote_average (user rating)
      expect(screen.getByText('8.1/10')).toBeInTheDocument();

      // Check overview (plot synopsis)
      expect(screen.getByText(/Every child comes into the world/)).toBeInTheDocument();
    });
  });

  it('should render poster image', async () => {
    vi.mocked(useMovieDetails).mockReturnValue({
      movie: mockMovie,
      videos: mockVideos,
      loading: false,
      error: null,
      isApiKeyError: false
    });

    renderWithRouter();

    await waitFor(() => {
      const poster = screen.getByAltText('Chappie');
      expect(poster).toBeInTheDocument();
      expect(poster).toHaveAttribute('src', expect.stringContaining('chappie.jpg'));
    });
  });

  it('should render trailers section', async () => {
    vi.mocked(useMovieDetails).mockReturnValue({
      movie: mockMovie,
      videos: mockVideos,
      loading: false,
      error: null,
      isApiKeyError: false
    });

    renderWithRouter();

    await waitFor(() => {
      expect(screen.getByText('TRAILERS')).toBeInTheDocument();
      expect(screen.getByText('Official Trailer')).toBeInTheDocument();
      expect(screen.getByText('Teaser')).toBeInTheDocument();
    });
  });

  it('should render Add to Favorite button', async () => {
    vi.mocked(useMovieDetails).mockReturnValue({
      movie: mockMovie,
      videos: mockVideos,
      loading: false,
      error: null,
      isApiKeyError: false
    });

    renderWithRouter();

    await waitFor(() => {
      expect(screen.getByText('Add to Favorite')).toBeInTheDocument();
    });
  });

  it('should render error state', () => {
    vi.mocked(useMovieDetails).mockReturnValue({
      movie: null,
      videos: null,
      loading: false,
      error: 'Failed to fetch movie details',
      isApiKeyError: false
    });

    renderWithRouter();

    expect(screen.getByText('Failed to fetch movie details')).toBeInTheDocument();
  });

  it('should render API key error state', () => {
    vi.mocked(useMovieDetails).mockReturnValue({
      movie: null,
      videos: null,
      loading: false,
      error: 'Invalid API key',
      isApiKeyError: true
    });

    renderWithRouter();

    expect(screen.getByText('API Key Required')).toBeInTheDocument();
  });

  it('should handle invalid movie ID', () => {
    vi.mocked(useMovieDetails).mockReturnValue({
      movie: null,
      videos: null,
      loading: false,
      error: null,
      isApiKeyError: false
    });

    render(
      <MemoryRouter initialEntries={['/movie/invalid']}>
        <Routes>
          <Route path="/movie/:id" element={<MovieDetailsPage />} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText('Invalid movie ID')).toBeInTheDocument();
  });

  it('should have back button in header', async () => {
    vi.mocked(useMovieDetails).mockReturnValue({
      movie: mockMovie,
      videos: mockVideos,
      loading: false,
      error: null,
      isApiKeyError: false
    });

    renderWithRouter();

    const backButton = screen.getByLabelText('Go back');
    expect(backButton).toBeInTheDocument();
  });

  it('should render header with Movie details title', async () => {
    vi.mocked(useMovieDetails).mockReturnValue({
      movie: mockMovie,
      videos: mockVideos,
      loading: false,
      error: null,
      isApiKeyError: false
    });

    renderWithRouter();

    expect(screen.getByRole('heading', { name: 'Movie details' })).toBeInTheDocument();
  });
});
