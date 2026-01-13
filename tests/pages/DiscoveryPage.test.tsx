import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { DiscoveryPage } from '../../src/pages/DiscoveryPage';

// Mock the useMovies hook
vi.mock('../../src/hooks/useMovies', () => ({
  useMovies: vi.fn()
}));

import { useMovies } from '../../src/hooks/useMovies';

const mockMovies = [
  {
    id: 1,
    title: 'Mad Max: Fury Road',
    original_title: 'Mad Max: Fury Road',
    overview: 'An apocalyptic story',
    poster_path: '/madmax.jpg',
    backdrop_path: null,
    release_date: '2015-05-15',
    vote_average: 7.6,
    vote_count: 1000,
    popularity: 100,
    adult: false,
    genre_ids: [28, 12],
    original_language: 'en',
    video: false
  },
  {
    id: 2,
    title: 'Jurassic World',
    original_title: 'Jurassic World',
    overview: 'Dinosaurs return',
    poster_path: '/jurassic.jpg',
    backdrop_path: null,
    release_date: '2015-06-12',
    vote_average: 6.7,
    vote_count: 800,
    popularity: 90,
    adult: false,
    genre_ids: [28, 878],
    original_language: 'en',
    video: false
  }
];

function renderWithRouter(component: React.ReactElement) {
  return render(
    <BrowserRouter>
      {component}
    </BrowserRouter>
  );
}

describe('DiscoveryPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render loading state', () => {
    vi.mocked(useMovies).mockReturnValue({
      movies: [],
      loading: true,
      error: null,
      isApiKeyError: false,
      refetch: vi.fn()
    });

    renderWithRouter(<DiscoveryPage />);

    expect(screen.getByText('Loading movies...')).toBeInTheDocument();
  });

  it('should render movie grid when loaded', async () => {
    vi.mocked(useMovies).mockReturnValue({
      movies: mockMovies,
      loading: false,
      error: null,
      isApiKeyError: false,
      refetch: vi.fn()
    });

    renderWithRouter(<DiscoveryPage />);

    await waitFor(() => {
      expect(screen.getByAltText('Mad Max: Fury Road')).toBeInTheDocument();
      expect(screen.getByAltText('Jurassic World')).toBeInTheDocument();
    });
  });

  it('should render error state', () => {
    vi.mocked(useMovies).mockReturnValue({
      movies: [],
      loading: false,
      error: 'Failed to fetch movies',
      isApiKeyError: false,
      refetch: vi.fn()
    });

    renderWithRouter(<DiscoveryPage />);

    expect(screen.getByText('Failed to fetch movies')).toBeInTheDocument();
  });

  it('should render API key error state', () => {
    vi.mocked(useMovies).mockReturnValue({
      movies: [],
      loading: false,
      error: 'API key is missing',
      isApiKeyError: true,
      refetch: vi.fn()
    });

    renderWithRouter(<DiscoveryPage />);

    expect(screen.getByText('API Key Required')).toBeInTheDocument();
  });

  it('should switch between Popular and Top Rated', async () => {
    const mockRefetch = vi.fn();
    vi.mocked(useMovies).mockReturnValue({
      movies: mockMovies,
      loading: false,
      error: null,
      isApiKeyError: false,
      refetch: mockRefetch
    });

    renderWithRouter(<DiscoveryPage />);

    // Find and click Top Rated button
    const topRatedButton = screen.getByRole('tab', { name: 'Top Rated' });
    fireEvent.click(topRatedButton);

    // The hook should be called with 'top_rated' category
    await waitFor(() => {
      expect(useMovies).toHaveBeenCalledWith('top_rated');
    });
  });

  it('should render header with correct title', () => {
    vi.mocked(useMovies).mockReturnValue({
      movies: mockMovies,
      loading: false,
      error: null,
      isApiKeyError: false,
      refetch: vi.fn()
    });

    renderWithRouter(<DiscoveryPage />);

    expect(screen.getByRole('heading', { name: 'Pop Movies' })).toBeInTheDocument();
  });

  it('should have clickable movie posters', async () => {
    vi.mocked(useMovies).mockReturnValue({
      movies: mockMovies,
      loading: false,
      error: null,
      isApiKeyError: false,
      refetch: vi.fn()
    });

    renderWithRouter(<DiscoveryPage />);

    const movieLink = screen.getByLabelText('View details for Mad Max: Fury Road');
    expect(movieLink).toHaveAttribute('href', '/movie/1');
  });
});
