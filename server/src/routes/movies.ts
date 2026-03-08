import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { SearchResponse, SearchResult } from '@shared/types'

const router = Router();
const prisma = new PrismaClient();

const TMDB_API_KEY = process.env.TMDB_API_KEY;
const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
const TMDB_IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/w500';

// Search movies/series on TMDB
router.get('/search', async (req: Request, res: Response) => {
  try {
    const { q } = req.query;
    console.log(`🔍 Search triggered for: "${q}"`); // LOG 1: Verify request receipt

    if (!q || q.toString().length < 2) {
      return res.status(400).json({ error: 'Search query must be at least 2 characters' });
    }

    const query = q.toString();
    
    console.log(`📡 Fetching from TMDB... Key exists: ${!!TMDB_API_KEY}`);

    // Search both movies and TV shows
    const [movieResponse, tvResponse] = await Promise.all([
      fetch(`${TMDB_BASE_URL}/search/movie?api_key=${TMDB_API_KEY}&query=${encodeURIComponent(query)}`, {
        headers: { 'Accept-Language': 'en-US' }
      }),
      fetch(`${TMDB_BASE_URL}/search/tv?api_key=${TMDB_API_KEY}&query=${encodeURIComponent(query)}`, {
        headers: { 'Accept-Language': 'en-US' }
      })
    ]);

    console.log(`📡 TMDB Responses - Movie: ${movieResponse.status}, TV: ${tvResponse.status}`);
    
    if (!movieResponse.ok || !tvResponse.ok) {
      const err = await movieResponse.text();
      console.error('❌ TMDB API Error Body:', err);
      return res.status(500).json({ error: 'TMDB API returned an error' });
    }

    const moviesData = await movieResponse.json() as SearchResponse;
    const tvShowsData = await tvResponse.json() as SearchResponse;

    console.log(`📊 Raw results - Movies: ${moviesData.results?.length || 0}, TV: ${tvShowsData.results?.length || 0}`);

    // Handle API errors or missing results
    const movieResults = moviesData.results || [];
    const tvResults = tvShowsData.results || [];
    
    // Combine and limit results
    const results: SearchResult[] = [
      ...movieResults.slice(0, 5).map((m): SearchResult => ({
        ...m,
        type: 'movie',
        media_type: 'movie',
        poster_path: m.poster_path ? `${TMDB_IMAGE_BASE_URL}${m.poster_path}` : null
      })),
      ...tvResults.slice(0, 5).map((t): SearchResult => ({
        ...t,
        type: 'series',
        media_type: 'tv',
        poster_path: t.poster_path ? `${TMDB_IMAGE_BASE_URL}${t.poster_path}` : null
      }))
    ].sort((a, b) => b.popularity - a.popularity).slice(0, 10);


    console.log(`✅ Returning ${results.length} total processed results`);

    res.json({ results });
  } catch (error) {
    console.error('Error searching TMDB:', error);
    res.status(500).json({ error: 'Failed to search movies' });
  }
});

// Get movie/series details
router.get('/:tmdbId', async (req: Request, res: Response) => {
  try {
    const { tmdbId } = req.params;

    // First check if movie is in our database
    const localMovie = await prisma.movie.findUnique({
      where: { tmdbId }
    });

    if (localMovie) {
      return res.json(localMovie);
    }

    // Fetch from TMDB
    const movieResponse = await fetch(
      `${TMDB_BASE_URL}/movie/${tmdbId}?api_key=${TMDB_API_KEY}&append_to_response=videos,similar`,
      { headers: { 'Accept-Language': 'en-US' } }
    );
    
    const tvResponse = await fetch(
      `${TMDB_BASE_URL}/tv/${tmdbId}?api_key=${TMDB_API_KEY}&append_to_response=videos,similar`,
      { headers: { 'Accept-Language': 'en-US' } }
    );

    const movieData = await movieResponse.json();
    const tvData = await tvResponse.json();

    const data = movieData.success ? movieData : tvData.success ? tvData : null;

    if (!data) {
      return res.status(404).json({ error: 'Movie not found' });
    }

    const isMovie = movieData.success;
    
    // Get trailer
    const trailer = data.videos?.results?.find(v => v.type === 'Trailer' && v.site === 'YouTube')?.key;

    const movieDataToSave = {
      tmdbId: data.id.toString(),
      title: data.title || data.name,
      type: isMovie ? 'movie' : 'series',
      poster: data.poster_path ? `${TMDB_IMAGE_BASE_URL}${data.poster_path}` : null,
      rating: data.vote_average || 0,
      year: data.release_date?.split('-')[0] || data.first_air_date?.split('-')[0] || new Date().getFullYear(),
      genres: JSON.stringify(data.genres?.map((g: any) => g.name) || []),
      synopsis: data.overview || 'No synopsis available',
      trailer: trailer ? `https://www.youtube.com/watch?v=${trailer}` : null
    };

    // Save to local database
    const savedMovie = await prisma.movie.upsert({
      where: { tmdbId: movieDataToSave.tmdbId },
      update: movieDataToSave,
      create: movieDataToSave
    });

    res.json(savedMovie);
  } catch (error) {
    console.error('Error fetching movie details:', error);
    res.status(500).json({ error: 'Failed to fetch movie details' });
  }
});

// Get popular movies (cached)
router.get('/popular', async (req, res) => {
  try {
    const { type } = req.query;
    
    const endpoint = type === 'series' 
      ? `${TMDB_BASE_URL}/tv/popular?api_key=${TMDB_API_KEY}`
      : `${TMDB_BASE_URL}/movie/popular?api_key=${TMDB_API_KEY}`;

    const response = await fetch(endpoint, {
      headers: { 'Accept-Language': 'en-US' }
    });
    
    const data = await response.json();
    
    const results = data.results.slice(0, 10).map((item: any) => ({
      ...item,
      type: type === 'series' ? 'series' : 'movie',
      poster_path: item.poster_path ? `${TMDB_IMAGE_BASE_URL}${item.poster_path}` : null,
      media_type: type === 'series' ? 'tv' : 'movie'
    }));

    res.json({ results });
  } catch (error) {
    console.error('Error fetching popular movies:', error);
    res.status(500).json({ error: 'Failed to fetch popular movies' });
  }
});

export default router;