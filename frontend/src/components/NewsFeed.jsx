import { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Send,
  Film,
  Heart,
  MessageCircle,
  Pencil,
  Trash2,
  Check,
  X,
  RefreshCw,
} from 'lucide-react';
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
  const [loadingPosts, setLoadingPosts] = useState(true);
  const [feedError, setFeedError] = useState('');

  const [reactions, setReactions] = useState([]);
  const [replies, setReplies] = useState([]);

  const [editingPostId, setEditingPostId] = useState(null);
  const [editContent, setEditContent] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

  const [openRepliesPostId, setOpenRepliesPostId] = useState(null);
  const [replyTextMap, setReplyTextMap] = useState({});

  const myDisplayName =
    profile?.display_name ||
    profile?.username ||
    user?.user_metadata?.display_name ||
    user?.email?.split('@')[0] ||
    'Member';

  const myAvatar = profile?.avatar_url || null;

  const fetchPosts = useCallback(async () => {
    setLoadingPosts(true);
    setFeedError('');
    const { data, error } = await supabase
      .from('posts')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(50);

    if (error) {
      console.error('fetchPosts error:', error);
      setFeedError(error.message || 'Failed to load feed');
      setPosts([]);
    } else {
      setPosts(data || []);
    }
    setLoadingPosts(false);
  }, []);

  const fetchReactions = useCallback(async () => {
    const { data, error } = await supabase.from('post_reactions').select('*');
    if (!error) setReactions(data || []);
  }, []);

  const fetchReplies = useCallback(async () => {
    const { data, error } = await supabase
      .from('post_replies')
      .select('*')
      .order('created_at', { ascending: true });
    if (!error) setReplies(data || []);
  }, []);

  useEffect(() => {
    fetchPosts();
    fetchReactions();
    fetchReplies();
  }, [fetchPosts, fetchReactions, fetchReplies]);

  // Realtime sync for mobile & web
  useEffect(() => {
    if (!user) return;

    const channel = supabase
      .channel('feed-realtime-sync')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'posts' },
        () => fetchPosts()
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'post_reactions' },
        () => fetchReactions()
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'post_replies' },
        () => fetchReplies()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, fetchPosts, fetchReactions, fetchReplies]);

  async function createPost(e) {
    e.preventDefault();
    if (!content.trim()) return;

    setPosting(true);
    const chosenMovie = movies.find((m) => String(m.id) === String(selectedMovieId));

    const { error } = await supabase.from('posts').insert({
      user_id: user.id,
      user_email: myDisplayName,
      user_avatar: myAvatar,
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

  function startEditPost(post) {
    setEditingPostId(post.id);
    setEditContent(post.content || '');
  }

  async function saveEditPost(postId) {
    if (!editContent.trim()) return;
    setSavingEdit(true);

    const { error } = await supabase
      .from('posts')
      .update({
        content: editContent.trim(),
        updated_at: new Date().toISOString(),
      })
      .eq('id', postId)
      .eq('user_id', user.id);

    setSavingEdit(false);

    if (error) {
      alert(error.message);
    } else {
      setEditingPostId(null);
      setEditContent('');
      fetchPosts();
    }
  }

  async function deletePost(postId) {
    if (!window.confirm('Delete this post?')) return;

    const { error } = await supabase
      .from('posts')
      .delete()
      .eq('id', postId)
      .eq('user_id', user.id);

    if (error) alert(error.message);
    else fetchPosts();
  }

  async function toggleReaction(post) {
    const postId = post.id;
    const existing = reactions.find(
      (r) => r.post_id === postId && r.user_id === user.id
    );

    if (existing) {
      const { error } = await supabase
        .from('post_reactions')
        .delete()
        .eq('id', existing.id);
      if (error) alert(error.message);
    } else {
      const { error } = await supabase.from('post_reactions').insert({
        post_id: postId,
        user_id: user.id,
      });
      if (error) {
        alert(error.message);
      } else if (post.user_id !== user.id) {
        await supabase.from('notifications').insert({
          recipient_id: post.user_id,
          actor_id: user.id,
          actor_name: myDisplayName,
          actor_avatar: myAvatar,
          type: 'post_like',
          post_id: post.id,
          message: `${myDisplayName} liked your post`,
        });
      }
    }
    fetchReactions();
  }

  async function submitReply(postId, e) {
    e.preventDefault();
    const text = (replyTextMap[postId] || '').trim();
    if (!text) return;

    const targetPost = posts.find((p) => p.id === postId);

    const { data: insertedReply, error } = await supabase
      .from('post_replies')
      .insert({
        post_id: postId,
        user_id: user.id,
        user_name: myDisplayName,
        user_avatar: myAvatar,
        content: text,
      })
      .select()
      .single();

    if (error) {
      alert(error.message);
    } else {
      if (targetPost && targetPost.user_id !== user.id) {
        await supabase.from('notifications').insert({
          recipient_id: targetPost.user_id,
          actor_id: user.id,
          actor_name: myDisplayName,
          actor_avatar: myAvatar,
          type: 'post_reply',
          post_id: postId,
          reply_id: insertedReply?.id || null,
          message: `${myDisplayName} replied to your post: "${text.slice(0, 70)}"`,
        });
      }
      setReplyTextMap((prev) => ({ ...prev, [postId]: '' }));
      fetchReplies();
    }
  }

  async function deleteReply(replyId) {
    const { error } = await supabase
      .from('post_replies')
      .delete()
      .eq('id', replyId)
      .eq('user_id', user.id);
    if (error) alert(error.message);
    else fetchReplies();
  }

  const showcaseMovies = movies.slice(0, 4);
  const dominoRotations = [-11, 8, -6, 10];
  const dominoX = [-66, -18, 30, 78];
  const dominoY = [-42, -12, 14, 36];

  return (
    <section className="panel-section feed-section">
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

      <form className="feed-box" onSubmit={createPost}>
        <div className="composer-top">
          {myAvatar ? (
            <img src={myAvatar} alt="Me" className="post-profile-avatar" />
          ) : (
            <div className="post-profile-avatar-fallback">
              {myDisplayName?.[0]?.toUpperCase() || 'U'}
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
              {movies.slice(0, 15).map((m) => (
                <option key={m.id} value={m.id}>
                  {m.title} ({m.releaseDate?.slice(0, 4) || 'N/A'})
                </option>
              ))}
            </select>
          </div>

          <button type="submit" className="primary-btn" disabled={posting}>
            <Send size={14} />
            {posting ? 'Posting...' : 'Post'}
          </button>
        </div>
      </form>

      {loadingPosts && posts.length === 0 ? (
        <p className="empty-text">Loading posts...</p>
      ) : feedError ? (
        <div className="mutual-empty-box">
          <h3>Could not load feed</h3>
          <p className="empty-text">{feedError}</p>
          <button
            type="button"
            className="primary-btn"
            style={{ marginTop: 10 }}
            onClick={fetchPosts}
          >
            <RefreshCw size={14} />
            Retry
          </button>
        </div>
      ) : posts.length === 0 ? (
        <p className="empty-text">No posts yet. Be the first to share.</p>
      ) : (
        <div className="rich-feed-list">
          {posts.map((post) => {
            const authorName = getCleanName(post, profiles, user, profile);
            const matchedProfile = profiles.find((p) => p.id === post.user_id);
            const avatarUrl = post.user_avatar || matchedProfile?.avatar_url;

            const isOwner = post.user_id === user.id;
            const isEditing = editingPostId === post.id;

            const postReactions = reactions.filter((r) => r.post_id === post.id);
            const reactedByMe = postReactions.some((r) => r.user_id === user.id);

            const postReplies = replies.filter((r) => r.post_id === post.id);
            const showReplies = openRepliesPostId === post.id;

            const isActuallyEdited =
              post.updated_at &&
              new Date(post.updated_at).getTime() -
                new Date(post.created_at).getTime() >
                5000;

            return (
              <motion.div
                key={post.id}
                className="bw-post"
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
                        {isActuallyEdited && ' • edited'}
                      </span>
                    </div>
                  </div>

                  {isOwner && !isEditing && (
                    <div className="post-owner-actions">
                      <button
                        type="button"
                        className="post-icon-action"
                        onClick={() => startEditPost(post)}
                        title="Edit post"
                      >
                        <Pencil size={13} />
                      </button>
                      <button
                        type="button"
                        className="post-icon-action danger"
                        onClick={() => deletePost(post.id)}
                        title="Delete post"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  )}
                </div>

                {isEditing ? (
                  <div className="post-edit-box">
                    <textarea
                      value={editContent}
                      onChange={(e) => setEditContent(e.target.value)}
                    />
                    <div className="post-edit-buttons">
                      <button
                        type="button"
                        className="primary-btn"
                        disabled={savingEdit}
                        onClick={() => saveEditPost(post.id)}
                      >
                        <Check size={13} />
                        {savingEdit ? 'Saving...' : 'Save'}
                      </button>
                      <button
                        type="button"
                        className="secondary"
                        onClick={() => setEditingPostId(null)}
                      >
                        <X size={13} />
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="bw-post-body">
                    <p className="post-content">{post.content}</p>

                    {post.movie_poster && (
                      <div className="post-attached-movie bw-movie-chip">
                        <img src={post.movie_poster} alt={post.movie_title} />
                        <span>{post.movie_title}</span>
                      </div>
                    )}
                  </div>
                )}

                <div className="post-footer-bar">
                  <button
                    type="button"
                    className={
                      reactedByMe ? 'post-react-btn active' : 'post-react-btn'
                    }
                    onClick={() => toggleReaction(post)}
                  >
                    <Heart size={14} />
                    {postReactions.length > 0 ? postReactions.length : 'Like'}
                  </button>

                  <button
                    type="button"
                    className="post-react-btn"
                    onClick={() =>
                      setOpenRepliesPostId(
                        openRepliesPostId === post.id ? null : post.id
                      )
                    }
                  >
                    <MessageCircle size={14} />
                    {postReplies.length > 0
                      ? `${postReplies.length} ${
                          postReplies.length === 1 ? 'Reply' : 'Replies'
                        }`
                      : 'Reply'}
                  </button>
                </div>

                <AnimatePresence>
                  {showReplies && (
                    <motion.div
                      className="post-replies-drawer"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                    >
                      {postReplies.length > 0 && (
                        <div className="replies-list">
                          {postReplies.map((rep) => (
                            <div key={rep.id} className="reply-item">
                              {rep.user_avatar ? (
                                <img
                                  src={rep.user_avatar}
                                  alt={rep.user_name}
                                  className="reply-avatar"
                                />
                              ) : (
                                <div className="reply-avatar-fallback">
                                  {(rep.user_name || 'U')?.[0]?.toUpperCase()}
                                </div>
                              )}
                              <div className="reply-body">
                                <div className="reply-meta">
                                  <strong>{rep.user_name || 'Member'}</strong>
                                  <span>
                                    {new Date(rep.created_at).toLocaleString()}
                                  </span>
                                  {rep.user_id === user.id && (
                                    <button
                                      type="button"
                                      className="reply-delete-btn"
                                      onClick={() => deleteReply(rep.id)}
                                      title="Delete reply"
                                    >
                                      <Trash2 size={11} />
                                    </button>
                                  )}
                                </div>
                                <p className="reply-text">{rep.content}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      <form
                        className="reply-form"
                        onSubmit={(e) => submitReply(post.id, e)}
                      >
                        <input
                          type="text"
                          placeholder={`Reply to ${authorName}...`}
                          value={replyTextMap[post.id] || ''}
                          onChange={(e) =>
                            setReplyTextMap((prev) => ({
                              ...prev,
                              [post.id]: e.target.value,
                            }))
                          }
                        />
                        <button type="submit" className="primary-btn">
                          <Send size={13} />
                          Send
                        </button>
                      </form>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      )}
    </section>
  );
}