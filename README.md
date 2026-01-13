# Pop Movies

[![Build Status](https://img.shields.io/badge/build-passing-brightgreen)](/)
[![Tests](https://img.shields.io/badge/tests-45%20passing-brightgreen)](/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-blue)](/)
[![React](https://img.shields.io/badge/React-18.3-61dafb)](/)
[![License](https://img.shields.io/badge/license-MIT-green)](/)

A mobile-first movie discovery app built for the **Red Thread Innovations** technical assessment. Browse popular and top-rated movies using TheMovieDB (TMDB) API.

<p align="center">
  <img src="screenshots/discovery-popular.png" alt="Discovery Screen" width="280" />
  &nbsp;&nbsp;
  <img src="screenshots/movie-details.png" alt="Movie Details" width="280" />
</p>

---

## Table of Contents

- [Quick Start](#quick-start)
- [Features](#features)
- [Architecture](#architecture)
- [Design Decisions](#design-decisions)
- [API Reference](#api-reference)
- [Testing](#testing)
- [Troubleshooting](#troubleshooting)
- [Project Structure](#project-structure)

---

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Configure API key
cp .env.example .env
# Edit .env and add your TMDB API key (see below)

# 3. Start development server
npm run dev

# 4. Open http://localhost:5173 on mobile or emulator
```

### Getting a TMDB API Key

1. Create account at [themoviedb.org](https://www.themoviedb.org/signup)
2. Go to [Settings → API](https://www.themoviedb.org/settings/api)
3. Click **Create** → Select **Developer**
4. Copy the **API Key (v3 auth)**
5. Add to `.env`:
   ```
   VITE_TMDB_API_KEY=your_api_key_here
   ```

---

## Features

| Feature | Description |
|---------|-------------|
| **Discovery Grid** | Responsive 2-column poster grid with skeleton loading |
| **Category Toggle** | Switch between Popular and Top Rated movies |
| **Movie Details** | Title, poster, synopsis, rating, release date, runtime, trailers |
| **Error Handling** | Graceful API errors with retry, specific message for invalid API key |
| **Accessibility** | Skip links, ARIA labels, reduced motion support, focus management |
| **Performance** | Request caching (5min TTL), image lazy loading, React.memo optimization |

---

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                      App + ErrorBoundary                │
├─────────────────────────────────────────────────────────┤
│                        Pages                            │
│              DiscoveryPage │ MovieDetailsPage           │
├─────────────────────────────────────────────────────────┤
│                     Custom Hooks                        │
│              useMovies │ useMovieDetails                │
│         (AbortController, caching, error handling)      │
├─────────────────────────────────────────────────────────┤
│                  UI Components (memo)                   │
│    PosterGrid │ PosterCard │ Header │ Loading │ etc.   │
├─────────────────────────────────────────────────────────┤
│                      API Layer                          │
│           tmdb.ts (fetch, cache, error classes)         │
│           types.ts (TypeScript interfaces)              │
└─────────────────────────────────────────────────────────┘
```

### Data Flow

```
User Action → Page → Hook → API Client → Cache Check → Fetch → State Update → Re-render
                              ↓
                     AbortController cleanup on unmount
```

---

## Design Decisions

### Why Plain CSS instead of Tailwind/Styled-Components?

| Consideration | Decision |
|---------------|----------|
| Assessment requirement | Demonstrate CSS proficiency without frameworks |
| Approach | CSS custom properties + BEM naming convention |
| Trade-off | More verbose, but shows understanding of CSS fundamentals |

### Why Custom Caching instead of React Query/SWR?

| Consideration | Decision |
|---------------|----------|
| Scope | Small app with simple caching needs |
| Approach | In-memory Map with 5-minute TTL |
| Trade-off | Less features, but zero additional dependencies |
| Future | Easy to migrate to React Query if needed |

### Why AbortController in Hooks?

| Problem | Solution |
|---------|----------|
| Memory leaks on fast navigation | AbortController cancels in-flight requests |
| State updates after unmount | `isMountedRef` check before setState |
| Race conditions | Abort previous request before starting new one |

### Performance Optimizations

| Optimization | Implementation |
|--------------|----------------|
| Component memoization | `React.memo` on all presentational components |
| Callback memoization | `useCallback` for event handlers passed to children |
| Image loading | `loading="lazy"`, `decoding="async"`, skeleton placeholders |
| Request deduplication | Cache hit returns immediately without network call |

---

## API Reference

**Base URL:** `https://api.themoviedb.org/3`

| Endpoint | Description |
|----------|-------------|
| `GET /movie/popular` | Popular movies list |
| `GET /movie/top_rated` | Top rated movies list |
| `GET /movie/{id}` | Movie details |
| `GET /movie/{id}/videos` | Movie trailers |

**Image URL Construction:**
```
https://image.tmdb.org/t/p/{size}/{poster_path}

Sizes: w92, w154, w185 (default), w342, w500, w780, original
```

---

## Testing

```bash
npm test              # Run all tests (45 tests)
npm run test:watch    # Watch mode
npm run test:coverage # Coverage report
```

### Test Coverage

| Layer | Tests | Coverage |
|-------|-------|----------|
| API Client | 28 | URL building, fetch, caching, errors, abort |
| DiscoveryPage | 7 | Loading, error, grid render, category switch |
| MovieDetailsPage | 10 | All required fields, trailers, navigation |

### What's Tested

- ✅ API URL construction and error handling
- ✅ Cache behavior (hit, miss, clear, bypass)
- ✅ AbortSignal passing to fetch
- ✅ Loading and error states
- ✅ Required fields rendering (title, poster, rating, etc.)
- ✅ Edge cases (empty data, invalid IDs, null values)

---

## Troubleshooting

### "TMDB API key is not configured"

```bash
# Verify .env exists and has the key
cat .env
# Should show: VITE_TMDB_API_KEY=your_actual_key

# Restart dev server after changing .env
npm run dev
```

### "Invalid API key" (401 error)

1. Verify key at [TMDB Settings](https://www.themoviedb.org/settings/api)
2. Use **API Key (v3 auth)**, not the API Read Access Token
3. Check for extra spaces in `.env`

### App not loading on mobile device

```bash
# Dev server binds to 0.0.0.0 by default
# Access via your machine's local IP:
http://192.168.x.x:5173
```

### Tests failing after changes

```bash
# Clear cache and reinstall
rm -rf node_modules
npm install
npm test
```

---

## Project Structure

```
src/
├── api/
│   ├── tmdb.ts              # API client, caching, error handling
│   └── types.ts             # TypeScript interfaces
├── components/
│   ├── ErrorBoundary.tsx    # React error boundary
│   ├── Header.tsx           # App header with navigation
│   ├── PosterCard.tsx       # Movie poster with skeleton loading
│   ├── PosterGrid.tsx       # Responsive grid layout
│   ├── Loading.tsx          # Loading spinner
│   ├── ErrorState.tsx       # Error display with retry
│   └── SegmentedControl.tsx # Category toggle (Popular/Top Rated)
├── hooks/
│   └── useMovies.ts         # Data fetching with AbortController
├── pages/
│   ├── DiscoveryPage.tsx    # Main grid screen
│   └── MovieDetailsPage.tsx # Movie details screen
├── routes/
│   └── AppRouter.tsx        # React Router config
└── styles/
    └── global.css           # CSS variables, reset, utilities

tests/
├── api/tmdb.test.ts         # 28 API tests
├── pages/
│   ├── DiscoveryPage.test.tsx    # 7 tests
│   └── MovieDetailsPage.test.tsx # 10 tests
└── setup.ts                 # Test configuration
```

---

## Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server at http://localhost:5173 |
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Preview production build |
| `npm test` | Run all tests |
| `npm run test:watch` | Tests in watch mode |
| `npm run lint` | ESLint check |

---

## Tech Stack

| Technology | Purpose |
|------------|---------|
| React 18 | UI framework |
| TypeScript 5.6 | Type safety |
| Vite 6 | Build tool |
| React Router 6 | Navigation |
| Vitest | Testing |
| React Testing Library | Component testing |

---

## License

MIT - Built for Red Thread Innovations technical assessment.
