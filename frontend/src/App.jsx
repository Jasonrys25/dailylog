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

  // Auth modal state for guests
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState('signup');
  const [authMessage, setAuthMessage] = useState('');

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

  // Always load live popular movies on landing page (even for guests)
  useEffect(() => {
    fetchPopularMovies();
  }, []);

  useEffect(() => {
    if (user) {
      fetchDiary();
      fetchWatchlist();
      fetchLikes();
    } else {
      setLogs([]);
      setWatchlist([]);
      setLikes([]);
    }
  }, [user]);

  function promptAuth(mode = 'signup', msg = '') {
    setAuthMode(mode);
    setAuthMessage(msg);
    setAuthModalOpen(true);
  }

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
      alert('Failed to fetch popular movies. Is backend running?');
    } finally {
      setLoading(false);
    }
  }

  async function searchMovies(e) {
    e.preventDefault();

    if (!user) {
      return promptAuth('login', 'Sign in or Sign Up to search movies.');
    }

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
      alert('Failed to fetch movies.');
    } finally {
      setLoading(false);
    }
  }

  async function openMovieDetails(movieId) {
    if (!user) {
      return promptAuth('signup', 'Sign in or Sign Up to view movie details and reviews.');
    }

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
    if (!user) {
      return promptAuth('signup', 'Sign in to like movies.');
    }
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
    if (!user) {
      return promptAuth('signup', 'Sign in to add movies to your Queue / Watchlist.');
    }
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

  function handleQueueClick() {
    if (!user) {
      return promptAuth('login', 'Sign in to view your Queue / Watchlist.');
    }
    document.getElementById('watchlist-section')?.scrollIntoView({ behavior: 'smooth' });
  }

  const myLogs = user ? logs.filter((l) => l.user_id === user.id) : [];
  const myLikesCount = user ? likes.filter((l) => l.user_id === user.id).length : 0;

  return (
    <>
      <BackgroundOrbs />

      <div className="container">
        <TopBar
          user={user}
          onSignOut={signOut}
          onOpenProfile={() => setProfileOpen(true)}
          onOpenAuth={(mode) => promptAuth(mode, '')}
          onOpenQueue={handleQueueClick}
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
          {user && isSearchMode && (
            <button type="button" className="secondary" onClick={fetchPopularMovies}>
              <Flame size={14} style={{ verticalAlign: 'middle', marginRight: 4 }} />
              Trending
            </button>
          )}
        </motion.form>

        <h2 className="section-title" style={{ marginTop: 0 }}>
          {user && isSearchMode ? 'Search Results' : 'Popular Today (Live)'}
        </h2>

        {loading && <p className="empty-text">Loading movies...</p>}

        <motion.div className="movie-grid" layout>
          <AnimatePresence>
            {movies.map((movie, index) => {
              const isLiked = user
                ? likes.some(
                    (l) => l.tmdb_movie_id === movie.id && l.user_id === user.id
                  )
                : false;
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

        {user && (
          <>
            <NewsFeed user={user} />
            <DiarySection logs={myLogs} onDeleteLog={deleteLog} />
            <div id="watchlist-section">
              <WatchlistSection
                watchlist={watchlist}
                onDeleteWatchlist={deleteWatchlist}
              />
            </div>
          </>
        )}

        <div className="footer">
          This product uses the TMDB API but is not endorsed or certified by TMDB.
        </div>
      </div>

      {authModalOpen && !user && (
        <AuthScreen
          initialMode={authMode}
          message={authMessage}
          onClose={() => setAuthModalOpen(false)}
        />
      )}

      <MovieDetailsModal
        selectedMovie={selectedMovie}
        tmdbReviews={tmdbReviews}
        detailsLoading={detailsLoading}
        onClose={() => setSelectedMovie(null)}
        onAddWatchlist={addToWatchlist}
        onSubmitDiaryEntry={submitDiaryEntry}
        allLogs={logs}
        userEmail={user?.email || ''}
        isLiked={
          selectedMovie && user
            ? likes.some(
                (l) => l.tmdb_movie_id === selectedMovie.id && l.user_id === user.id
              )
            : false
        }
        onToggleLike={toggleLike}
      />

      {profileOpen && user && (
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