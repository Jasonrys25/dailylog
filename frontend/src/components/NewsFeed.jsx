import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Send, Film } from 'lucide-react';
import { supabase } from '../supabaseClient';

function getCleanName(post, profiles, currentUser, profile) {
  const matched = profiles.find((p) => p.id === post.user_id);
  const raw =
    matched?.display_name ||
    matched?.username ||
    post.user_email ||
    'Member';

  if (raw === currentUser?.email && (profile?.display_name || profile?.username)) {
    return profile.display_name || profile.username;
  }
  if (raw.includes('@')) {
    return raw.split('@')[0];
  }
  return raw.replace(/^@/, '');
}

export default function NewsFeed({ user, profile, profiles = [], movies = [] }) {
  const [posts, setPosts] = useState([]);
  const [content, setContent] = useState('');
  const [selectedMovieId, setSelectedMovieId] = useState('');
  const [posting, setPosting] = useState(false);

  useEffect(() => {
    fetchPosts();
  }, []);

  async function fetchPosts() {
    const { data, error } = await supabase
      .from('posts')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(30);
    if (!error) setPosts(data || []);
  }

  async function createPost(e) {
    e.preventDefault();
    if (!content.trim()) return;

    setPosting(true);
    const displayName =
      profile?.display_name ||
      profile?.username ||
      user?.user_metadata?.display_name ||
      user?.email?.split('@')[0];

    const chosenMovie = movies.find((m) => String(m.id) === String(selectedMovieId));

    const { error } = await supabase.from('posts').insert({
      user_id: user.id,
      user_email: displayName,
      user_avatar: profile?.avatar_url || null,
      content: content.trim(),
      tmdb_movie_id: chosenMovie ? chosenMovie.id : null,
      movie_title: chosenMovie ? chosenMovie.title : null,
      movie_poster: chosenMovie ? chosenMovie.poster : null,
    });

    setPosting(false);

    if (error) alert(error.message);
    else {
      setContent('');
      setSelectedMovieId('');
      fetchPosts();
    }
  }

  const showcaseMovies = movies.slice(0, 4);

  const dominoRotations = [-11, 8, -6, 10];
  const dominoX = [-66, -18, 30, 78];
  const dominoY = [-42, -12, 14, 36];

  return (
    <section className="panel-section feed-section">
      {/* Film Community Showcase with Domino Cascade (No @ tags) */}
      <div className="feed-showcase-banner">
        <div className="feed-showcase-copy">
          <span className="feed-eyebrow">FILM COMMUNITY &amp; DIARIES</span>
          <h2>
            Showcase, share, &amp; discover films
            <br />
            <span>across our community.</span>
          </h2>
          <p>
            Dynamic movie lovers where diaries and reviews merge. Post recommendations,
            attach a poster, and connect with mutual followers.
          </p>
        </div>

        <div className="feed-floating-collage">
          {(showcaseMovies.length > 0
            ? showcaseMovies
            : [1, 2, 3, 4].map((i) => ({ id: i, title: `Film ${i}` }))
          ).map((m, idx) => (
            <motion.div
              key={m.id || idx}
              className="collage-card"
              style={{ zIndex: idx + 1 }}
              initial={{
                opacity: 0,
                x: dominoX[idx % 4],
                y: dominoY[idx % 4] - 24,
                rotate: dominoRotations[idx % 4] - 14,
              }}
              animate={{
                opacity: 1,
                x: dominoX[idx % 4],
                y: dominoY[idx % 4],
                rotate: dominoRotations[idx % 4],
              }}
              transition={{
                delay: idx * 0.08,
                type: 'spring',
                stiffness: 190,
                damping: 18,
              }}
              whileHover={{
                scale: 1.09,
                rotate: 0,
                y: dominoY[idx % 4] - 16,
                zIndex: 25,
              }}
            >
              {m.poster ? (
                <img src={m.poster} alt={m.title} />
              ) : (
                <div className="collage-card-gradient" />
              )}
            </motion.div>
          ))}
        </div>
      </div>

      <div className="section-header" style={{ marginTop: 22 }}>
        <h2>Community Feed</h2>
        <span className="count-badge">{posts.length} posts</span>
      </div>

      {/* Composer */}
      <form className="feed-box" onSubmit={createPost}>
        <div className="composer-top">
          {profile?.avatar_url ? (
            <img src={profile.avatar_url} alt="Me" className="post-profile-avatar" />
          ) : (
            <div className="post-profile-avatar-fallback">
              {(profile?.display_name || user?.email || 'U')?.[0]?.toUpperCase()}
            </div>
          )}
          <textarea
            placeholder="Share a movie thought, review, or recommendation..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />
        </div>

        <div className="composer-bottom">
          <div className="composer-movie-picker">
            <Film size={14} />
            <select
              value={selectedMovieId}
              onChange={(e) => setSelectedMovieId(e.target.value)}
            >
              <option value="">Attach a movie poster (optional)</option>
              {movies.slice(0, 12).map((m) => (
                <option key={m.id} value={m.id}>
                  {m.title} ({m.releaseDate?.slice(0, 4) || 'N/A'})
                </option>
              ))}
            </select>
          </div>

          <button type="submit" className="bw-post-btn" disabled={posting}>
            <Send size={14} />
            {posting ? 'Posting...' : 'Post'}
          </button>
        </div>
      </form>

      {posts.length === 0 ? (
        <p className="empty-text">No posts yet. Be the first to share.</p>
      ) : (
        <div className="rich-feed-list">
          {posts.map((post) => {
            const authorName = getCleanName(post, profiles, user, profile);
            const matchedProfile = profiles.find((p) => p.id === post.user_id);
            const avatarUrl = post.user_avatar || matchedProfile?.avatar_url;

            return (
              <motion.div
                key={post.id}
                className="post-card bw-post"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <div className="bw-post-header">
                  <div className="bw-author">
                    {avatarUrl ? (
                      <img
                        src={avatarUrl}
                        alt={authorName}
                        className="post-profile-avatar"
                      />
                    ) : (
                      <div className="post-profile-avatar-fallback">
                        {authorName?.[0]?.toUpperCase() || 'U'}
                      </div>
                    )}
                    <div className="bw-author-meta">
                      <strong className="bw-author-name">{authorName}</strong>
                      <span className="bw-post-time">
                        {new Date(post.created_at).toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="bw-post-body">
                  <p className="post-content">{post.content}</p>

                  {post.movie_poster && (
                    <div className="post-attached-movie bw-movie-chip">
                      <img src={post.movie_poster} alt={post.movie_title} />
                      <span>{post.movie_title}</span>
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </section>
  );
}