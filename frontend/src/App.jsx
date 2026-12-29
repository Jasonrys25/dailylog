import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Flame } from 'lucide-react';
import { supabase } from './supabaseClient';
import BackgroundOrbs from './components/BackgroundOrbs';
import TopBar from './components/TopBar';
import AuthScreen from './components/AuthScreen';
import MovieCard from './components/MovieCard';
import MovieDetailsModal from './components/MovieDetailsModal';
import DiarySection from './components/DiarySection';
import WatchlistSection from './components/WatchlistSection';
import NewsFeed from './components/NewsFeed';
import ProfileModal from './components/ProfileModal';
import './App.css';

function App() {
  const [user, setUser] = useState(null);
  const [profileOpen, setProfileOpen] = useState(false);

  const [query, setQuery] = useState('');
  const [movies, setMovies] = useState([]);
  const [isSearchMode, setIsSearchMode] = useState(false);
  const [loading, setLoading] = useState(false);

  const [selectedMovie, setSelectedMovie] = useState(null);
  const [tmdbReviews, setTmdbReviews] = useState([]);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const [logs, setLogs] = useState([]);
  const [watchlist, setWatchlist] = useState([]);
  const [likes, setLikes] = useState([]);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (user) {
      fetchDiary();
      fetchWatchlist();
      fetchLikes();
      if (!isSearchMode) fetchPopularMovies();
    } else {
      setLogs([]);
      setWatchlist([]);
      setLikes([]);
      setMovies([]);
    }
  }, [user]);

  async function signOut() {
    await supabase.auth.signOut();
  }

  async function fetchPopularMovies() {
    setLoading(true);
    setIsSearchMode(false);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/movies/popular`);
      const data = await res.json();
      setMovies(data.results || []);
    } catch (err) {
      console.error(err);
      alert('Failed to fetch popular movies. Is backend running on port 3000?');
    } finally {
      setLoading(false);
    }
  }

  async function searchMovies(e) {
    e.preventDefault();
    if (!query.trim()) return fetchPopularMovies();

    setLoading(true);
    setIsSearchMode(true);
    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_URL}/api/movies/search?query=${encodeURIComponent(query)}`
      );
      const data = await res.json();
      setMovies(data.results || []);
    } catch (err) {
      console.error(err);
      alert('Failed to fetch movies. Is backend running on port 3000?');
    } finally {
      setLoading(false);
    }
  }

  async function openMovieDetails(movieId) {
    setDetailsLoading(true);
    setTmdbReviews([]);
    try {
      const [detailRes, reviewsRes] = await Promise.all([
        fetch(`${import.meta.env.VITE_API_URL}/api/movies/${movieId}`),
        fetch(`${import.meta.env.VITE_API_URL}/api/movies/${movieId}/reviews`),
      ]);

      const detailData = await detailRes.json();
      const reviewsData = await reviewsRes.json();

      setSelectedMovie(detailData);
      setTmdbReviews(reviewsData.reviews || []);
    } catch (err) {
      console.error(err);
      alert('Could not load movie details or reviews.');
    } finally {
      setDetailsLoading(false);
    }
  }

  async function fetchDiary() {
    const { data, error } = await supabase
      .from('logs')
      .select('*')
      .order('created_at', { ascending: false });
    if (!error) setLogs(data || []);
  }

  async function fetchWatchlist() {
    const { data, error } = await supabase
      .from('watchlist')
      .select('*')
      .order('created_at', { ascending: false });
    if (!error) setWatchlist(data || []);
  }

  async function fetchLikes() {
    const { data, error } = await supabase
      .from('movie_likes')
      .select('*')
      .order('created_at', { ascending: false });
    if (!error) setLikes(data || []);
  }

  async function toggleLike(movie) {
    if (!user) return;
    const existing = likes.find(
      (l) => l.tmdb_movie_id === movie.id && l.user_id === user.id
    );

    if (existing) {
      const { error } = await supabase
        .from('movie_likes')
        .delete()
        .eq('id', existing.id);
      if (error) alert(error.message);
    } else {
      const { error } = await supabase.from('movie_likes').insert({
        user_id: user.id,
        tmdb_movie_id: movie.id,
        title: movie.title,
        poster_path: movie.poster,
      });
      if (error) alert(error.message);
    }
    fetchLikes();
  }

  async function addToWatchlist(movie) {
    if (!user) return;
    const { error } = await supabase.from('watchlist').insert({
      user_id: user.id,
      tmdb_movie_id: movie.id,
      title: movie.title,
      poster_path: movie.poster,
    });
    if (error) alert(error.message);
    else fetchWatchlist();
  }

  async function submitDiaryEntry(movie, ratingValue, reviewText) {
    if (!user) return;
    const numRating = Number(ratingValue);
    if (Number.isNaN(numRating) || numRating < 0 || numRating > 5) {
      return alert('Please enter a rating between 0 and 5.');
    }

    const { error } = await supabase.from('logs').insert({
      user_id: user.id,
      user_email: user.email,
      tmdb_movie_id: movie.id,
      title: movie.title,
      poster_path: movie.poster,
      rating: numRating,
      review: reviewText.trim(),
    });

    if (error) alert(error.message);
    else fetchDiary();
  }

  async function deleteLog(id) {
    const { error } = await supabase.from('logs').delete().eq('id', id);
    if (error) alert(error.message);
    else fetchDiary();
  }

  async function deleteWatchlist(id) {
    const { error } = await supabase.from('watchlist').delete().eq('id', id);
    if (error) alert(error.message);
    else fetchWatchlist();
  }

  if (!user) {
    return (
      <>
        <BackgroundOrbs />
        <AuthScreen />
      </>
    );
  }

  const myLogs = logs.filter((l) => l.user_id === user.id);
  const myLikesCount = likes.filter((l) => l.user_id === user.id).length;

  return (
    <>
      <BackgroundOrbs />

      <div className="container">
        <TopBar
          user={user}
          onSignOut={signOut}
          onOpenProfile={() => setProfileOpen(true)}
        />

        <motion.form
          onSubmit={searchMovies}
          className="search-form"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <input
            type="text"
            placeholder="Search a movie (e.g. Avengers)..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button type="submit">Search</button>
          {isSearchMode && (
            <button type="button" className="secondary" onClick={fetchPopularMovies}>
              <Flame size={14} style={{ verticalAlign: 'middle', marginRight: 4 }} />
              Trending
            </button>
          )}
        </motion.form>

        <h2 className="section-title" style={{ marginTop: 0 }}>
          {isSearchMode ? 'Search Results' : 'Popular Today (Live)'}
        </h2>

        {loading && <p className="empty-text">Loading movies...</p>}

        <motion.div className="movie-grid" layout>
          <AnimatePresence>
            {movies.map((movie, index) => {
              const isLiked = likes.some(
                (l) => l.tmdb_movie_id === movie.id && l.user_id === user.id
              );
              return (
                <MovieCard
                  key={movie.id}
                  movie={movie}
                  index={index}
                  isLiked={isLiked}
                  onToggleLike={toggleLike}
                  onOpenDetails={openMovieDetails}
                  onAddWatchlist={addToWatchlist}
                />
              );
            })}
          </AnimatePresence>
        </motion.div>

        <NewsFeed user={user} />

        <DiarySection logs={myLogs} onDeleteLog={deleteLog} />
        <WatchlistSection watchlist={watchlist} onDeleteWatchlist={deleteWatchlist} />

        <div className="footer">
          This product uses the TMDB API but is not endorsed or certified by TMDB.
        </div>
      </div>

      <MovieDetailsModal
        selectedMovie={selectedMovie}
        tmdbReviews={tmdbReviews}
        detailsLoading={detailsLoading}
        onClose={() => setSelectedMovie(null)}
        onAddWatchlist={addToWatchlist}
        onSubmitDiaryEntry={submitDiaryEntry}
        allLogs={logs}
        userEmail={user.email}
        isLiked={
          selectedMovie
            ? likes.some(
                (l) => l.tmdb_movie_id === selectedMovie.id && l.user_id === user.id
              )
            : false
        }
        onToggleLike={toggleLike}
      />

      {profileOpen && (
        <ProfileModal
          user={user}
          logs={logs}
          watchlist={watchlist}
          likesCount={myLikesCount}
          onClose={() => setProfileOpen(false)}
        />
      )}
    </>
  );
}

export default App;