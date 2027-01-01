import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  UserPlus,
  UserCheck,
  Send,
  MessageCircle,
  Lock,
  Users,
  Search,
} from 'lucide-react';

export default function SocialSection({
  mode, // 'people' | 'messages'
  currentUser,
  profiles = [],
  follows = [],
  messages = [],
  activeChatId,
  onSelectChat,
  onToggleFollow,
  onSendMessage,
}) {
  const [search, setSearch] = useState('');
  const [messageText, setMessageText] = useState('');

  const myFollowingIds = follows
    .filter((f) => f.follower_id === currentUser.id)
    .map((f) => f.following_id);

  const isMutual = (otherUserId) => {
    const iFollowThem = follows.some(
      (f) => f.follower_id === currentUser.id && f.following_id === otherUserId
    );
    const theyFollowMe = follows.some(
      (f) => f.follower_id === otherUserId && f.following_id === currentUser.id
    );
    return iFollowThem && theyFollowMe;
  };

  const getFollowersCount = (userId) =>
    follows.filter((f) => f.following_id === userId).length;

  const getFollowingCount = (userId) =>
    follows.filter((f) => f.follower_id === userId).length;

  // ================= PEOPLE TAB =================
  if (mode === 'people') {
    const filtered = profiles.filter((p) => {
      if (p.id === currentUser.id) return false;
      const q = search.toLowerCase();
      return (
        (p.display_name || '').toLowerCase().includes(q) ||
        (p.username || '').toLowerCase().includes(q)
      );
    });

    return (
      <section className="full-page-panel">
        <div className="section-header">
          <h2>People &amp; Network</h2>
          <span className="count-badge">{filtered.length} members</span>
        </div>

        <div className="search-form" style={{ marginBottom: 18 }}>
          <input
            type="text"
            placeholder="Search users by name or username..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {filtered.length === 0 ? (
          <div className="empty-state-box">
            <Users size={24} />
            <h3>No other members found</h3>
            <p className="empty-text">
              Try searching a different name or invite friends to join DailyLog.
            </p>
          </div>
        ) : (
          <div className="people-grid">
            {filtered.map((person) => {
              const following = myFollowingIds.includes(person.id);
              const mutual = isMutual(person.id);

              return (
                <motion.div
                  key={person.id}
                  className="person-card"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <div className="person-top">
                    {person.avatar_url ? (
                      <img
                        src={person.avatar_url}
                        alt={person.display_name || person.username}
                        className="person-avatar"
                      />
                    ) : (
                      <div className="person-avatar-fallback">
                        {(person.display_name || person.username || 'U')
                          ?.[0]
                          ?.toUpperCase()}
                      </div>
                    )}
                    <div>
                      <strong className="person-name">
                        {person.display_name || person.username || 'Member'}
                      </strong>
                      <p className="person-username">
                        @{person.username || 'user'}
                        {mutual && <span className="mutual-badge">Mutual</span>}
                      </p>
                    </div>
                  </div>

                  <div className="person-stats">
                    <span>{getFollowersCount(person.id)} followers</span>
                    <span>•</span>
                    <span>{getFollowingCount(person.id)} following</span>
                  </div>

                  <div className="person-actions">
                    <button
                      type="button"
                      className={following ? 'secondary' : 'primary-btn'}
                      onClick={() => onToggleFollow(person.id)}
                    >
                      {following ? (
                        <UserCheck size={14} />
                      ) : (
                        <UserPlus size={14} />
                      )}
                      {following ? 'Following' : 'Follow'}
                    </button>

                    <button
                      type="button"
                      className="secondary"
                      disabled={!mutual}
                      title={
                        mutual
                          ? 'Message this mutual follower'
                          : 'Follow each other to unlock direct messages'
                      }
                      onClick={() => {
                        if (mutual) onSelectChat(person.id);
                      }}
                    >
                      {mutual ? (
                        <MessageCircle size={14} />
                      ) : (
                        <Lock size={14} />
                      )}
                      {mutual ? 'Message' : 'Mutual only'}
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </section>
    );
  }

  // ================= MESSAGES TAB (MUTUALS ONLY) =================
  const mutualPartners = profiles.filter(
    (p) => p.id !== currentUser.id && isMutual(p.id)
  );

  const activePartner =
    mutualPartners.find((p) => p.id === activeChatId) || mutualPartners[0];

  const conversation = messages
    .filter(
      (m) =>
        activePartner &&
        ((m.sender_id === currentUser.id && m.receiver_id === activePartner.id) ||
          (m.sender_id === activePartner.id && m.receiver_id === currentUser.id))
    )
    .sort((a, b) => new Date(a.created_at) - new Date(b.created_at));

  async function handleSend(e) {
    e.preventDefault();
    if (!messageText.trim() || !activePartner) return;
    await onSendMessage(activePartner.id, messageText.trim());
    setMessageText('');
  }

  return (
    <section className="full-page-panel">
      <div className="section-header">
        <h2>Direct Messages (Mutuals Only)</h2>
        <span className="count-badge">{mutualPartners.length} mutuals</span>
      </div>

      {mutualPartners.length === 0 ? (
        <div className="empty-state-box">
          <Lock size={24} />
          <h3>Messages unlock when you mutually follow each other</h3>
          <p className="empty-text">
            Go to the <strong>People</strong> tab and follow someone back who
            follows you. You can still post and interact with everyone in the{' '}
            <strong>Feed</strong>.
          </p>
        </div>
      ) : (
        <div className="chat-layout">
          <div className="chat-users-list">
            {mutualPartners.map((p) => {
              const isActive = activePartner?.id === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  className={isActive ? 'chat-user-btn active' : 'chat-user-btn'}
                  onClick={() => onSelectChat(p.id)}
                >
                  {p.avatar_url ? (
                    <img
                      src={p.avatar_url}
                      alt={p.display_name || p.username}
                      className="chat-avatar"
                    />
                  ) : (
                    <div className="chat-avatar-fallback">
                      {(p.display_name || p.username || 'U')?.[0]?.toUpperCase()}
                    </div>
                  )}
                  <div className="chat-user-meta">
                    <strong>{p.display_name || p.username || 'Member'}</strong>
                    <span>@{p.username || 'user'}</span>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="chat-window">
            {activePartner ? (
              <>
                <div className="chat-window-header">
                  <strong>
                    {activePartner.display_name || activePartner.username}
                  </strong>
                  <span>@{activePartner.username || 'user'} • Mutual</span>
                </div>

                <div className="chat-messages">
                  {conversation.length === 0 ? (
                    <p className="empty-text">
                      Start a conversation with this mutual follower.
                    </p>
                  ) : (
                    conversation.map((msg) => {
                      const mine = msg.sender_id === currentUser.id;
                      return (
                        <div
                          key={msg.id}
                          className={
                            mine ? 'chat-bubble mine' : 'chat-bubble theirs'
                          }
                        >
                          <p>{msg.content}</p>
                          <span>
                            {new Date(msg.created_at).toLocaleTimeString()}
                          </span>
                        </div>
                      );
                    })
                  )}
                </div>

                <form className="chat-input-row" onSubmit={handleSend}>
                  <input
                    type="text"
                    placeholder="Write a message..."
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                  />
                  <button type="submit" className="primary-btn">
                    <Send size={14} />
                    Send
                  </button>
                </form>
              </>
            ) : (
              <p className="empty-text">Select a mutual follower to message.</p>
            )}
          </div>
        </div>
      )}
    </section>
  );
}