const express = require("express");
const router = express.Router();

const TMDB_BASE = "https://api.themoviedb.org/3";

function formatMovie(movie) {
  return {
    id: movie.id,
    title: movie.title,
    releaseDate: movie.release_date,
    overview: movie.overview,
    poster: movie.poster_path
      ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
      : null,
    backdrop: movie.backdrop_path
      ? `https://image.tmdb.org/t/p/w780${movie.backdrop_path}`
      : null,
    rating: movie.vote_average,
    voteCount: movie.vote_count,
  };
}

// 1. Popular today (live)
router.get("/popular", async (req, res) => {
  try {
    const url = `${TMDB_BASE}/trending/movie/day?api_key=${process.env.TMDB_API_KEY}`;
    const response = await fetch(url);
    const data = await response.json();
    res.json({ results: (data.results || []).map(formatMovie) });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch popular movies" });
  }
});

// 2. All 19 TMDB Genres
router.get("/genres", async (req, res) => {
  try {
    const url = `${TMDB_BASE}/genre/movie/list?api_key=${process.env.TMDB_API_KEY}&language=en-US`;
    const response = await fetch(url);
    const data = await response.json();
    res.json({ genres: data.genres || [] });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch genres" });
  }
});

// 3. Discover by multiple genres (AND) and/or year
router.get("/discover", async (req, res) => {
  try {
    const { genres, year } = req.query;
    const params = new URLSearchParams({
      api_key: process.env.TMDB_API_KEY,
      language: "en-US",
      sort_by: "popularity.desc",
      include_adult: "false",
      page: "1",
    });

    // Comma-separated IDs in with_genres = AND (must have all selected genres)
    if (genres && genres.trim()) {
      params.append("with_genres", genres.trim());
    }
    if (year && year.trim()) {
      params.append("primary_release_year", year.trim());
    }

    const url = `${TMDB_BASE}/discover/movie?${params.toString()}`;
    const response = await fetch(url);
    const data = await response.json();

    res.json({ results: (data.results || []).map(formatMovie) });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to discover movies" });
  }
});

// 4. Search movies
router.get("/search", async (req, res) => {
  try {
    const query = req.query.query;
    if (!query) {
      return res.status(400).json({ error: "Missing query parameter" });
    }

    const url = `${TMDB_BASE}/search/movie?api_key=${process.env.TMDB_API_KEY}&query=${encodeURIComponent(query)}`;
    const response = await fetch(url);
    const data = await response.json();

    res.json({ results: (data.results || []).map(formatMovie) });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch movies" });
  }
});

// 5. Real user reviews from TMDB
router.get("/:id/reviews", async (req, res) => {
  try {
    const { id } = req.params;
    const url = `${TMDB_BASE}/movie/${id}/reviews?api_key=${process.env.TMDB_API_KEY}&language=en-US&page=1`;
    const response = await fetch(url);
    const data = await response.json();

    const reviews = (data.results || []).map((review) => ({
      id: review.id,
      author: review.author,
      rating: review.author_details?.rating ?? null,
      content: review.content,
      createdAt: review.created_at,
    }));

    res.json({ reviews, totalResults: data.total_results || 0 });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch reviews" });
  }
});

// 6. Movie details + credits
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const url = `${TMDB_BASE}/movie/${id}?api_key=${process.env.TMDB_API_KEY}&append_to_response=credits`;
    const response = await fetch(url);

    if (!response.ok) {
      return res.status(response.status).json({ error: "Movie not found" });
    }

    const movie = await response.json();

    const director =
      movie.credits?.crew?.find((member) => member.job === "Director")?.name ||
      "Unknown";

    const cast = (movie.credits?.cast || []).slice(0, 5).map((actor) => actor.name);

    res.json({
      id: movie.id,
      title: movie.title,
      tagline: movie.tagline,
      overview: movie.overview,
      releaseDate: movie.release_date,
      runtime: movie.runtime,
      rating: movie.vote_average,
      voteCount: movie.vote_count,
      poster: movie.poster_path
        ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
        : null,
      backdrop: movie.backdrop_path
        ? `https://image.tmdb.org/t/p/w780${movie.backdrop_path}`
        : null,
      genres: (movie.genres || []).map((genre) => genre.name),
      director,
      cast,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch movie details" });
  }
});

module.exports = router;