import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Flame,
  Star,
  Bookmark,
  BookOpen,
  MessageSquare,
  Users,
  MessageCircle,
  Pencil,
} from 'lucide-react';
import { supabase } from './supabaseClient';
import BackgroundOrbs from './components/BackgroundOrbs';
import TopBar from './components/TopBar';
import AuthScreen from './components/AuthScreen';
import MovieCard from './components/MovieCard';
import MovieDetailsModal from './components/MovieDetailsModal';
import DiarySection from './components/DiarySection';
import WatchlistSection from './components/WatchlistSection';
import NewsFeed from './components/NewsFeed';
import SocialSection from './components/SocialSection';
import ProfileModal from './components/ProfileModal';
import './App.css';

function App() {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [profileOpen, setProfileOpen] = useState(false);

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState('signup');
  const [authMessage, setAuthMessage] = useState('');

  const [activeTab, setActiveTab] = useState('films');
  const [activeChatId, setActiveChatId] = useState(null);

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
  const [profiles, setProfiles] = useState([]);
  const [follows, setFollows] = useState([]);
  const [messages, setMessages] = useState([]);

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
    fetchPopularMovies();
  }, []);

  useEffect(() => {
    if (user) {
      ensureAndFetchProfile(user);
      fetchDiary();
      fetchWatchlist();
      fetchLikes();
      fetchProfiles();
      fetchFollows();
      fetchMessages();
    } else {
      setProfile(null);
      setLogs([]);
      setWatchlist([]);
      setLikes([]);
      setProfiles([]);
      setFollows([]);
      setMessages([]);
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

    const { error } = await supabase
      .from('profiles')
      .upsert({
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
      if (error) alert(error.message);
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

  function handleWatchlistClick() {
    if (!user) return promptAuth('login', 'Sign in to view your Watchlist.');
    setActiveTab('diary');
    document
      .getElementById('watchlist-sidebar')
      ?.scrollIntoView({ behavior: 'smooth' });
  }

  const displayName =
    profile?.display_name ||
    user?.user_metadata?.display_name ||
    user?.email?.split('@')[0] ||
    'User';

  const username =
    profile?.username || user?.user_metadata?.username || user?.email?.split('@')[0] || 'user';

  const myLogs = user ? logs.filter((l) => l.user_id === user.id) : [];
  const myLikesCount = user
    ? likes.filter((l) => l.user_id === user.id).length
    : 0;
  const followersCount = user
    ? follows.filter((f) => f.following_id === user.id).length
    : 0;
  const followingCount = user
    ? follows.filter((f) => f.follower_id === user.id).length
    : 0;

  const unreadCount = user
    ? messages.filter(
        (m) => m.receiver_id === user.id && m.sender_id !== user.id
      ).length
    : 0;

  const currentYear = new Date().getFullYear();
  const thisYearCount = myLogs.filter(
    (l) => new Date(l.created_at).getFullYear() === currentYear
  ).length;

  const tabs = [
    { id: 'films', label: 'Films', icon: Flame },
    { id: 'diary', label: 'Diary', icon: BookOpen },
    { id: 'feed', label: 'Feed', icon: MessageSquare },
    { id: 'people', label: 'People', icon: Users },
    { id: 'messages', label: 'Messages', icon: MessageCircle },
  ];

  return (
    <>
      <BackgroundOrbs />

      <div className="container">
        <TopBar
          user={user}
          profile={profile}
          activeTab={activeTab}
          unreadCount={unreadCount}
          onSignOut={signOut}
          onOpenProfile={() => setProfileOpen(true)}
          onOpenAuth={(mode) => promptAuth(mode, '')}
          onOpenWatchlist={handleWatchlistClick}
          onOpenLog={() => {
            setActiveTab('films');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onSelectTab={(tab) => setActiveTab(tab)}
        />

        {/* Profile Banner */}
        {user && (
          <motion.section
            className="profile-banner"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="profile-left">
              {profile?.avatar_url ? (
                <img
                  src={profile.avatar_url}
                  alt={displayName}
                  className="profile-avatar-lg-img"
                />
              ) : (
                <div className="profile-avatar-lg">
                  {displayName?.[0]?.toUpperCase() || 'U'}
                </div>
              )}

              <div>
                <h2 className="profile-name">{displayName}</h2>
                <p className="profile-sub">
                  @{username} • {user.email}
                </p>
              </div>

              <button
                type="button"
                className="secondary edit-profile-inline-btn"
                onClick={() => setProfileOpen(true)}
              >
                <Pencil size={13} />
                Edit Profile
              </button>
            </div>

            <div className="profile-stats-row">
              <div className="stat-item">
                <strong>{myLogs.length}</strong>
                <span>FILMS</span>
              </div>
              <div className="stat-item">
                <strong>{thisYearCount}</strong>
                <span>THIS YEAR</span>
              </div>
              <div className="stat-item">
                <strong>{followersCount}</strong>
                <span>FOLLOWERS</span>
              </div>
              <div className="stat-item">
                <strong>{followingCount}</strong>
                <span>FOLLOWING</span>
              </div>
            </div>
          </motion.section>
        )}

        {/* Profile Tabs */}
        {user && (
          <div className="profile-tabs">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  className={isActive ? 'tab-btn active' : 'tab-btn'}
                  onClick={() => setActiveTab(tab.id)}
                >
                  <Icon size={15} />
                  {tab.label}
                  {isActive && (
                    <motion.div
                      className="tab-underline"
                      layoutId="activeTabUnderline"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    />
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* Search Bar */}
        <motion.form
          onSubmit={searchMovies}
          className="search-form"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <input
            type="text"
            placeholder="Search a movie (e.g. Avengers)..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button type="submit" className="primary-btn">
            Search
          </button>
          {user && isSearchMode && (
            <button
              type="button"
              className="secondary"
              onClick={fetchPopularMovies}
            >
              <Flame size={14} />
              Trending
            </button>
          )}
        </motion.form>

        {/* Main Layout */}
        <div className="main-layout">
          <div className="main-column">
            {(!user || activeTab === 'films') && (
              <>
                <div className="section-header">
                  <h2>
                    {user && isSearchMode
                      ? 'Search Results'
                      : 'Popular Today (Live)'}
                  </h2>
                </div>

                {loading && <p className="empty-text">Loading movies...</p>}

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
              </>
            )}

            {user && activeTab === 'diary' && (
              <DiarySection logs={myLogs} onDeleteLog={deleteLog} />
            )}

            {user && activeTab === 'feed' && (
              <NewsFeed user={user} profile={profile} />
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

          {user && (
            <aside className="sidebar-column" id="watchlist-sidebar">
              <div className="sidebar-block">
                <div className="section-header">
                  <h2>Profile Snapshot</h2>
                </div>
                <div className="sidebar-stats-box">
                  <div>
                    <Star size={15} className="star-icon" />
                    <span>Total Logs: {myLogs.length}</span>
                  </div>
                  <div>
                    <Bookmark size={15} className="accent-icon" />
                    <span>In Watchlist: {watchlist.length}</span>
                  </div>
                  <div>
                    <Users size={15} className="accent-icon" />
                    <span>Followers: {followersCount}</span>
                  </div>
                </div>
              </div>

              <WatchlistSection
                watchlist={watchlist}
                onDeleteWatchlist={deleteWatchlist}
              />
            </aside>
          )}
        </div>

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
    </>
  );
}

export default App;