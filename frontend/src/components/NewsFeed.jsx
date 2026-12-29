import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Send } from 'lucide-react';
import { supabase } from '../supabaseClient';

export default function NewsFeed({ user }) {
  const [posts, setPosts] = useState([]);
  const [content, setContent] = useState('');

  useEffect(() => {
    fetchPosts();
  }, []);

  async function fetchPosts() {
    const { data, error } = await supabase
      .from('posts')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(25);
    if (!error) setPosts(data || []);
  }

  async function createPost(e) {
    e.preventDefault();
    if (!content.trim()) return;

    const { error } = await supabase.from('posts').insert({
      user_id: user.id,
      user_email: user.email,
      content: content.trim(),
    });

    if (error) alert(error.message);
    else {
      setContent('');
      fetchPosts();
    }
  }

  return (
    <section className="panel-section" style={{ marginTop: 32 }}>
      <div className="section-header">
        <h2>Movie Feed</h2>
        <span className="count-badge">{posts.length} posts</span>
      </div>

      <form className="feed-box" onSubmit={createPost}>
        <textarea
          placeholder="Share a movie thought, review, or recommendation..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
        />
        <div className="feed-submit-row">
          <button type="submit" className="primary-btn">
            <Send size={14} />
            Post
          </button>
        </div>
      </form>

      {posts.length === 0 ? (
        <p className="empty-text">No posts yet. Be the first to share.</p>
      ) : (
        posts.map((post) => (
          <motion.div
            key={post.id}
            className="post-card"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="post-header">
              <strong>{post.user_email}</strong>
              <span>{new Date(post.created_at).toLocaleString()}</span>
            </div>
            <p className="post-content">{post.content}</p>
          </motion.div>
        ))
      )}
    </section>
  );
}