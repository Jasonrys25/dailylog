import { useEffect, useState } from 'react';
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
    <div style={{ marginTop: 36 }}>
      <h2 className="section-title">Movie Feed</h2>

      <form className="feed-box" onSubmit={createPost}>
        <textarea
          placeholder="Share a movie thought, review, or recommendation..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
        />
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button type="submit">Post</button>
        </div>
      </form>

      {posts.length === 0 ? (
        <p className="empty-text">No posts yet. Be the first to share!</p>
      ) : (
        posts.map((post) => (
          <div key={post.id} className="post-card">
            <div className="post-header">
              <strong>{post.user_email}</strong>
              <span>{new Date(post.created_at).toLocaleString()}</span>
            </div>
            <p className="post-content">{post.content}</p>
          </div>
        ))
      )}
    </div>
  );
}