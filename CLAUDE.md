# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Mobile-first movie discovery app for the Red Thread Innovations technical assessment. Uses TheMovieDB (TMDB) API to display popular and top-rated movies.

## Commands

```bash
npm install          # Install dependencies
npm run dev          # Start development server (http://localhost:5173)
npm run build        # Production build
npm test             # Run all tests
npm run test:watch   # Run tests in watch mode
npm run lint         # Run ESLint
```

## Architecture

```
src/
├── api/             # TMDB API client and TypeScript types
│   ├── tmdb.ts      # Fetch functions, URL builders, helpers
│   └── types.ts     # Movie, MovieDetails, VideoResponse interfaces
├── components/      # Reusable UI components with co-located CSS
├── hooks/           # useMovies, useMovieDetails custom hooks
├── pages/           # DiscoveryPage, MovieDetailsPage
├── routes/          # React Router configuration
└── styles/          # Global CSS variables and reset
tests/               # Vitest + React Testing Library tests
```

## Key Patterns

- **API client** (`src/api/tmdb.ts`): All TMDB interactions go through typed fetch functions with error handling for 401 (ApiKeyError) and general errors (ApiError)
- **Image URLs**: Use `buildPosterUrl(path, size)` - sizes are 'w92', 'w154', 'w185' (default), 'w342', 'original'
- **Custom hooks**: `useMovies(category)` and `useMovieDetails(id)` handle loading/error states
- **Plain CSS**: No frameworks - uses CSS custom properties in `src/styles/global.css`, BEM naming

## API Configuration

```bash
cp .env.example .env
# Add your TMDB API key to VITE_TMDB_API_KEY
```

Get API key from https://www.themoviedb.org/settings/api

## TMDB Endpoints Used

- `GET /movie/popular` - Popular movies list
- `GET /movie/top_rated` - Top rated movies list
- `GET /movie/{id}` - Movie details
- `GET /movie/{id}/videos` - Movie trailers
