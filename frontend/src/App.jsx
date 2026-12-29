import { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, Bookmark, Users } from 'lucide-react';
import { supabase } from './supabaseClient';
import BackgroundOrbs from './components/BackgroundOrbs';
import TopBar from './components/TopBar';
import HeroShowcase from './components/HeroShowcase';
import GenreFilter from './components/GenreFilter';
import AuthScreen from './components/AuthScreen';
import MovieCard from './components/MovieCard';
import MovieDetailsModal from './components/MovieDetailsModal';
import DiarySection from './components/DiarySection';
import WatchlistSection from './components/WatchlistSection';
import NewsFeed from './components/NewsFeed';
import SocialSection from './components/SocialSection';
import ProfileModal from './components/ProfileModal';
import NotificationsPanel from './components/NotificationsPanel';
import './App.css';

const FALLBACK_GENRE_MAP = {
  28: 'Action',
  12: 'Adventure',
  16: 'Animation',
  35: 'Comedy',
  80: 'Crime',
  99: 'Documentary',
  18: 'Drama',
  10751: 'Family',
  14: 'Fantasy',
  36: 'History',
  27: 'Horror',
  10402: 'Music',
  9648: 'Mystery',
  10749: 'Romance',
  878: 'Science Fiction',
  10770: 'TV Movie',
  53: 'Thriller',
  10752: 'War',
  37: 'Western',
};

function App() {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState('signup');
  const [authMessage, setAuthMessage] = useState('');

  const [activeTab, setActiveTab] = useState('films');
  const [activeChatId, setActiveChatId] = useState(null);

  const [query, setQuery] = useState('');
  const [movies, setMovies] = useState([]);
  const [genres, setGenres] = useState([]);
  const [selectedGenres, setSelectedGenres] = useState([]);
  const [selectedYear, setSelectedYear] = useState(null);
  const [selectedDecade, setSelectedDecade] = useState(null);
  const [sortBy, setSortBy] = useState('popular');

  const [isSearchMode, setIsSearchMode] = useState(false);
  const [isDiscoverMode, setIsDiscoverMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalResults, setTotalResults] = useState(0);

  const [selectedMovie, setSelectedMovie] = useState(null);
  const [tmdbReviews, setTmdbReviews] = useState([]);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const [logs, setLogs] = useState([]);
  const [watchlist, setWatchlist] = useState([]);
  const [likes, setLikes] = useState([]);
  const [profiles, setProfiles] = useState([]);
  const [follows, setFollows] = useState([]);
  const [messages, setMessages] = useState([]);
  const [notifications, setNotifications] = useState([]);

  const moviesSectionRef = useRef(null);
  const loadMoreRef = useRef(null);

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
    fetchPopularMovies(1, false, sortBy);
    fetchGenres();
  }, []);

  const fetchNotifications = useCallback(async () => {
    if (!user) return;
    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .eq('recipient_id', user.id)
      .order('created_at', { ascending: false })
      .limit(50);
    if (!error) setNotifications(data || []);
  }, [user]);

  useEffect(() => {
    if (user) {
      ensureAndFetchProfile(user);
      fetchDiary();
      fetchWatchlist();
      fetchLikes();
      fetchProfiles();
      fetchFollows();
      fetchMessages();
      fetchNotifications();
    } else {
      setProfile(null);
      setLogs([]);
      setWatchlist([]);
      setLikes([]);
      setProfiles([]);
      setFollows([]);
      setMessages([]);
      setNotifications([]);
    }
  }, [user, fetchNotifications]);

  // Realtime notifications
  useEffect(() => {
    if (!user) return;

    const channel = supabase
      .channel('notifications-realtime')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'notifications',
          filter: `recipient_id=eq.${user.id}`,
        },
        () => {
          fetchNotifications();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, fetchNotifications]);

  useEffect(() => {
    const el = loadMoreRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (
          entries[0].isIntersecting &&
          page < totalPages &&
          !loading &&
          !loadingMore &&
          activeTab === 'films' &&
          !isSearchMode
        ) {
          loadNextPage();
        }
      },
      { rootMargin: '300px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [
    page,
    totalPages,
    loading,
    loadingMore,
    activeTab,
    selectedGenres,
    selectedYear,
    selectedDecade,
    sortBy,
    isSearchMode,
    isDiscoverMode,
  ]);

  function promptAuth(mode = 'signup', msg = '') {
    setAuthMode(mode);
    setAuthMessage(msg);
    setAuthModalOpen(true);
  }

  async function signOut() {
    await supabase.auth.signOut();
  }

  async function ensureAndFetchProfile(authUser) {
    const { data: existing } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', authUser.id)
      .maybeSingle();

    if (existing) {
      setProfile(existing);
    } else {
      const defaultName =
        authUser.user_metadata?.display_name ||
        authUser.email?.split('@')[0] ||
        'User';
      const defaultUsername =
        authUser.user_metadata?.username || authUser.email?.split('@')[0] || 'user';

      const newProfile = {
        id: authUser.id,
        email: authUser.email,
        display_name: defaultName,
        username: defaultUsername,
        avatar_url: authUser.user_metadata?.avatar_url || null,
        bio: '',
      };

      const { data: inserted } = await supabase
        .from('profiles')
        .upsert(newProfile)
        .select()
        .single();

      setProfile(inserted || newProfile);
    }
  }

  async function updateProfile({ displayName, username, avatarUrl, bio }) {
    const updates = {
      display_name: displayName,
      username,
      avatar_url: avatarUrl || null,
      bio: bio || '',
    };

    const { error } = await supabase.from('profiles').upsert({
      id: user.id,
      email: user.email,
      ...updates,
    });

    if (error) {
      alert(error.message);
      return;
    }

    await supabase.auth.updateUser({
      data: {
        display_name: displayName,
        username,
        avatar_url: avatarUrl || null,
      },
    });

    setProfile((prev) => ({ ...prev, ...updates }));
    fetchProfiles();
    alert('Profile updated!');
  }

  async function fetchGenres() {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/movies/genres`);
      const data = await res.json();
      if (data.genres && data.genres.length > 0) {
        setGenres(data.genres);
      }
    } catch (err) {
      console.error('Failed to fetch genres', err);
    }
  }

  async function fetchPopularMovies(pageNum = 1, append = false, sortMode = sortBy) {
    if (append) setLoadingMore(true);
    else setLoading(true);

    if (!append) {
      setIsSearchMode(false);
      setIsDiscoverMode(false);
    }

    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_URL}/api/movies/popular?page=${pageNum}&sort=${sortMode}`
      );
      const data = await res.json();
      const next = data.results || [];

      setMovies((prev) => (append ? [...prev, ...next] : next));
      setPage(data.page || pageNum);
      setTotalPages(data.totalPages || 1);
      setTotalResults(data.totalResults || next.length);
    } catch (err) {
      console.error(err);
      if (!append) alert('Failed to fetch popular movies.');
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }

  async function fetchDiscoverMovies(
    genreIds,
    yearVal,
    decadeVal,
    sortMode,
    pageNum = 1,
    append = false
  ) {
    if (append) setLoadingMore(true);
    else setLoading(true);

    if (!append) {
      setIsSearchMode(false);
      setIsDiscoverMode(true);
    }

    try {
      const params = new URLSearchParams();
      params.append('page', String(pageNum));
      params.append('sort', sortMode || 'popular');

      if (genreIds && genreIds.length > 0) {
        params.append('genres', genreIds.join(','));
      }
      if (yearVal) {
        params.append('year', String(yearVal));
      } else if (decadeVal) {
        params.append('decade', String(decadeVal));
      }

      const res = await fetch(
        `${import.meta.env.VITE_API_URL}/api/movies/discover?${params.toString()}`
      );
      const data = await res.json();
      const next = data.results || [];

      setMovies((prev) => (append ? [...prev, ...next] : next));
      setPage(data.page || pageNum);
      setTotalPages(data.totalPages || 1);
      setTotalResults(data.totalResults || next.length);

      if (!append) {
        moviesSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
      }
    } catch (err) {
      console.error(err);
      if (!append) alert('Failed to filter movies.');
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }

  function runFilterQuery(
    nextGenres = selectedGenres,
    nextYear = selectedYear,
    nextDecade = selectedDecade,
    nextSort = sortBy
  ) {
    const hasGenre = nextGenres.length > 0;
    const hasYear = Boolean(nextYear);
    const hasDecade = Boolean(nextDecade);

    if (!hasGenre && !hasYear && !hasDecade) {
      fetchPopularMovies(1, false, nextSort);
    } else {
      fetchDiscoverMovies(nextGenres, nextYear, nextDecade, nextSort, 1, false);
    }
  }

  function loadNextPage() {
    const nextPage = page + 1;
    if (nextPage > totalPages || isSearchMode) return;

    if (isDiscoverMode) {
      fetchDiscoverMovies(
        selectedGenres,
        selectedYear,
        selectedDecade,
        sortBy,
        nextPage,
        true
      );
    } else {
      fetchPopularMovies(nextPage, true, sortBy);
    }
  }

  function handleToggleGenre(genreId) {
    const nextGenres = selectedGenres.includes(genreId)
      ? selectedGenres.filter((id) => id !== genreId)
      : [...selectedGenres, genreId];

    setSelectedGenres(nextGenres);
    runFilterQuery(nextGenres, selectedYear, selectedDecade, sortBy);
  }

  function handleClearGenres() {
    setSelectedGenres([]);
    runFilterQuery([], selectedYear, selectedDecade, sortBy);
  }

  function handleSelectYear(yearVal) {
    const nextYear = yearVal === null ? null : yearVal;
    setSelectedYear(nextYear);
    runFilterQuery(selectedGenres, nextYear, selectedDecade, sortBy);
  }

  function handleSelectDecade(decadeVal) {
    const nextDecade = decadeVal === null ? null : decadeVal;
    setSelectedDecade(nextDecade);
    setSelectedYear(null);
    runFilterQuery(selectedGenres, null, nextDecade, sortBy);
  }

  function handleSelectSort(nextSort) {
    setSortBy(nextSort);
    runFilterQuery(selectedGenres, selectedYear, selectedDecade, nextSort);
  }

  function handleResetAll() {
    setSelectedGenres([]);
    setSelectedYear(null);
    setSelectedDecade(null);
    setSortBy('popular');
    fetchPopularMovies(1, false, 'popular');
  }

  async function searchMovies(e) {
    if (e) e.preventDefault();

    if (!user) {
      return promptAuth('login', 'Sign in or Sign Up to search movies.');
    }

    if (!query.trim()) {
      return runFilterQuery(selectedGenres, selectedYear, selectedDecade, sortBy);
    }

    setLoading(true);
    setIsSearchMode(true);
    setIsDiscoverMode(false);
    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_URL}/api/movies/search?query=${encodeURIComponent(query)}`
      );
      const data = await res.json();
      setMovies(data.results || []);
      setPage(1);
      setTotalPages(1);
      setTotalResults((data.results || []).length);
      setActiveTab('films');
      moviesSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
    } catch (err) {
      console.error(err);
      alert('Failed to fetch movies.');
    } finally {
      setLoading(false);
    }
  }

  async function openMovieDetails(movieId) {
    if (!user) {
      return promptAuth(
        'signup',
        'Sign in or Sign Up to view movie details and reviews.'
      );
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

  async function fetchProfiles() {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false });
    if (!error) setProfiles(data || []);
  }

  async function fetchFollows() {
    const { data, error } = await supabase
      .from('follows')
      .select('*')
      .order('created_at', { ascending: false });
    if (!error) setFollows(data || []);
  }

  async function fetchMessages() {
    const { data, error } = await supabase
      .from('messages')
      .select('*')
      .order('created_at', { ascending: true });
    if (!error) setMessages(data || []);
  }

  async function toggleFollow(targetUserId) {
    if (!user) return;
    const existing = follows.find(
      (f) => f.follower_id === user.id && f.following_id === targetUserId
    );

    if (existing) {
      const { error } = await supabase
        .from('follows')
        .delete()
        .eq('id', existing.id);
      if (error) alert(error.message);
    } else {
      const { error } = await supabase.from('follows').insert({
        follower_id: user.id,
        following_id: targetUserId,
      });
      if (error) {
        alert(error.message);
      } else if (targetUserId !== user.id) {
        const displayName =
          profile?.display_name ||
          profile?.username ||
          user?.user_metadata?.display_name ||
          user?.email?.split('@')[0] ||
          'Someone';

        await supabase.from('notifications').insert({
          recipient_id: targetUserId,
          actor_id: user.id,
          actor_name: displayName,
          actor_avatar: profile?.avatar_url || null,
          type: 'follow',
          message: `${displayName} started following you`,
        });
      }
    }
    fetchFollows();
  }

  async function sendMessage(receiverId, content) {
    if (!user) return;
    const { error } = await supabase.from('messages').insert({
      sender_id: user.id,
      receiver_id: receiverId,
      content,
    });
    if (error) alert(error.message);
    else fetchMessages();
  }

  async function toggleLike(movie) {
    if (!user) return promptAuth('signup', 'Sign in to like movies.');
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
    if (!user) return promptAuth('signup', 'Sign in to add movies to your Watchlist.');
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

    const displayName =
      profile?.display_name ||
      user?.user_metadata?.display_name ||
      user.email;

    const { error } = await supabase.from('logs').insert({
      user_id: user.id,
      user_email: displayName,
      user_avatar: profile?.avatar_url || null,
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

  async function markAllNotificationsRead() {
    if (!user) return;
    const { error } = await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('recipient_id', user.id)
      .eq('is_read', false);
    if (!error) fetchNotifications();
  }

  function handleOpenNotifications() {
    setNotificationsOpen(true);
    markAllNotificationsRead();
  }

  function handleWatchlistClick() {
    if (!user) return promptAuth('login', 'Sign in to view your Watchlist.');
    setActiveTab('watchlist');
  }

  const displayName =
    profile?.display_name ||
    user?.user_metadata?.display_name ||
    user?.email?.split('@')[0] ||
    'User';

  const myLogs = user ? logs.filter((l) => l.user_id === user.id) : [];
  const myLikesCount = user
    ? likes.filter((l) => l.user_id === user.id).length
    : 0;

  const unreadCount = user
    ? messages.filter(
        (m) => m.receiver_id === user.id && m.sender_id !== user.id
      ).length
    : 0;

  const unreadNotifications = user
    ? notifications.filter((n) => !n.is_read).length
    : 0;

  const genreMap = {};
  (genres.length > 0
    ? genres
    : Object.entries(FALLBACK_GENRE_MAP).map(([id, name]) => ({
        id: Number(id),
        name,
      }))
  ).forEach((g) => {
    genreMap[g.id] = g.name;
  });

  const selectedGenreNames = selectedGenres.map((id) => genreMap[id]).filter(Boolean);
  const decadeLabel = selectedDecade ? `${selectedDecade}s` : null;
  const sortLabel = sortBy === 'rating' ? 'Highest Rated' : 'Most Popular';

  const gridHeading = isSearchMode
    ? 'Search Results'
    : isDiscoverMode
    ? `${selectedGenreNames.length > 0 ? selectedGenreNames.join(' + ') : 'All Genres'} ${
        selectedYear ? `(${selectedYear})` : decadeLabel ? `(${decadeLabel})` : ''
      } — ${sortLabel}`.trim()
    : sortBy === 'rating'
    ? 'Highest Rated Movies (All Time)'
    : 'Popular Today (Live)';

  return (
    <>
      <BackgroundOrbs />

      <div className="container">
        <TopBar
          user={user}
          profile={profile}
          activeTab={activeTab}
          unreadCount={unreadCount}
          unreadNotifications={unreadNotifications}
          query={query}
          setQuery={setQuery}
          onSearch={searchMovies}
          onSignOut={signOut}
          onOpenProfile={() => setProfileOpen(true)}
          onOpenAuth={(mode) => promptAuth(mode, '')}
          onOpenWatchlist={handleWatchlistClick}
          onOpenNotifications={handleOpenNotifications}
          onOpenLog={() => {
            setActiveTab('films');
            moviesSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
          }}
          onSelectTab={(tab) => setActiveTab(tab)}
        />

        {activeTab === 'films' && (
          <HeroShowcase
            movies={movies}
            onOpenMovie={openMovieDetails}
            onScrollDown={() =>
              moviesSectionRef.current?.scrollIntoView({ behavior: 'smooth' })
            }
            onOpenLog={() => {
              if (!user) promptAuth('signup', 'Sign in to start logging movies.');
              else moviesSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
            }}
          />
        )}

        {activeTab === 'films' ? (
          <div className="main-layout with-filter" ref={moviesSectionRef}>
            <GenreFilter
              genres={genres}
              selectedGenres={selectedGenres}
              selectedYear={selectedYear}
              selectedDecade={selectedDecade}
              sortBy={sortBy}
              onToggleGenre={handleToggleGenre}
              onClearGenres={handleClearGenres}
              onSelectYear={handleSelectYear}
              onSelectDecade={handleSelectDecade}
              onSelectSort={handleSelectSort}
              onResetAll={handleResetAll}
            />

            <div className="main-column">
              <div className="section-header">
                <h2>{gridHeading}</h2>
                <span className="count-badge">
                  {totalResults > 0 ? `${totalResults} movies` : ''}
                </span>
              </div>

              {loading && <p className="empty-text">Loading movies...</p>}

              {!loading && movies.length === 0 && (
                <p className="empty-text">
                  No movies found for this combination.
                </p>
              )}

              <motion.div className="movie-grid" layout>
                <AnimatePresence>
                  {movies.map((movie, index) => {
                    const isLiked = user
                      ? likes.some(
                          (l) =>
                            l.tmdb_movie_id === movie.id && l.user_id === user.id
                        )
                      : false;
                    return (
                      <MovieCard
                        key={`${movie.id}-${index}`}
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

              {!loading && !isSearchMode && movies.length > 0 && (
                <div className="load-more-zone" ref={loadMoreRef}>
                  {page < totalPages ? (
                    <button
                      type="button"
                      className="load-more-btn"
                      disabled={loadingMore}
                      onClick={loadNextPage}
                    >
                      {loadingMore
                        ? 'Loading more movies...'
                        : `Load More Movies (Page ${page} of ${totalPages})`}
                    </button>
                  ) : (
                    <p className="empty-text" style={{ textAlign: 'center' }}>
                      You've reached the end ({movies.length} movies loaded).
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="full-tab-page">
            {user && activeTab === 'diary' && (
              <DiarySection logs={myLogs} onDeleteLog={deleteLog} />
            )}

            {user && activeTab === 'watchlist' && (
              <WatchlistSection
                watchlist={watchlist}
                onDeleteWatchlist={deleteWatchlist}
              />
            )}

            {user && activeTab === 'feed' && (
              <NewsFeed
                user={user}
                profile={profile}
                profiles={profiles}
                movies={movies}
              />
            )}

            {user && (activeTab === 'people' || activeTab === 'messages') && (
              <SocialSection
                mode={activeTab}
                currentUser={user}
                profiles={profiles}
                follows={follows}
                messages={messages}
                activeChatId={activeChatId}
                onSelectChat={(id) => {
                  setActiveChatId(id);
                  setActiveTab('messages');
                }}
                onToggleFollow={toggleFollow}
                onSendMessage={sendMessage}
              />
            )}
          </div>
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
        userEmail={displayName || user?.email || ''}
        isLiked={
          selectedMovie && user
            ? likes.some(
                (l) =>
                  l.tmdb_movie_id === selectedMovie.id && l.user_id === user.id
              )
            : false
        }
        onToggleLike={toggleLike}
      />

      {profileOpen && user && (
        <ProfileModal
          user={user}
          profile={profile}
          logs={logs}
          watchlist={watchlist}
          follows={follows}
          likesCount={myLikesCount}
          onUpdateProfile={updateProfile}
          onClose={() => setProfileOpen(false)}
        />
      )}

      <AnimatePresence>
        {notificationsOpen && user && (
          <NotificationsPanel
            notifications={notifications}
            onClose={() => setNotificationsOpen(false)}
            onMarkAllRead={markAllNotificationsRead}
          />
        )}
      </AnimatePresence>
    </>
  );
}

export default App;