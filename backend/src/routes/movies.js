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

// 1. Popular today (live) — or Highest Rated across all movies if sort=rating
router.get("/popular", async (req, res) => {
  try {
    const page = Number(req.query.page) || 1;
    const sort = (req.query.sort || "popular").toLowerCase();

    if (sort === "rating") {
      const params = new URLSearchParams({
        api_key: process.env.TMDB_API_KEY,
        language: "en-US",
        sort_by: "vote_average.desc",
        "vote_count.gte": "500",
        include_adult: "false",
        page: String(page),
      });

      const url = `${TMDB_BASE}/discover/movie?${params.toString()}`;
      const response = await fetch(url);
      const data = await response.json();

      return res.json({
        results: (data.results || []).map(formatMovie),
        page: data.page || page,
        totalPages: Math.min(data.total_pages || 1, 500),
        totalResults: data.total_results || 0,
      });
    }

    const url = `${TMDB_BASE}/trending/movie/day?api_key=${process.env.TMDB_API_KEY}&page=${page}`;
    const response = await fetch(url);
    const data = await response.json();

    res.json({
      results: (data.results || []).map(formatMovie),
      page: data.page || page,
      totalPages: Math.min(data.total_pages || 1, 500),
      totalResults: data.total_results || 0,
    });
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

// 3. Discover by multi-genre (AND), exact year, decade, sort (popular/rating), and pagination
router.get("/discover", async (req, res) => {
  try {
    const { genres, year, decade, sort } = req.query;
    const page = Number(req.query.page) || 1;
    const sortMode = (sort || "popular").toLowerCase();

    const params = new URLSearchParams({
      api_key: process.env.TMDB_API_KEY,
      language: "en-US",
      include_adult: "false",
      page: String(page),
    });

    if (sortMode === "rating") {
      params.append("sort_by", "vote_average.desc");
      // Lower threshold for older years so real classics still show up
      const numericYear = Number(year) || Number(decade) || 2025;
      params.append("vote_count.gte", numericYear < 1970 ? "25" : "120");
    } else {
      params.append("sort_by", "popularity.desc");
    }

    // Comma-separated IDs = AND match (e.g. 28,35 = Action AND Comedy)
    if (genres && genres.trim()) {
      params.append("with_genres", genres.trim());
    }

    if (year && year.trim()) {
      params.append("primary_release_year", year.trim());
    } else if (decade && decade.trim()) {
      const dec = decade.trim().toLowerCase();
      if (dec === "pre-1920") {
        params.append("primary_release_date.gte", "1870-01-01");
        params.append("primary_release_date.lte", "1919-12-31");
      } else {
        const start = parseInt(dec, 10);
        if (!Number.isNaN(start)) {
          params.append("primary_release_date.gte", `${start}-01-01`);
          params.append("primary_release_date.lte", `${start + 9}-12-31`);
        }
      }
    }

    const url = `${TMDB_BASE}/discover/movie?${params.toString()}`;
    const response = await fetch(url);
    const data = await response.json();

    res.json({
      results: (data.results || []).map(formatMovie),
      page: data.page || page,
      totalPages: Math.min(data.total_pages || 1, 500),
      totalResults: data.total_results || 0,
    });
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