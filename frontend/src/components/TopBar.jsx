import { motion } from 'framer-motion';
import {
  LogOut,
  User,
  Bookmark,
  Plus,
  Compass,
  BookOpen,
  MessageSquare,
} from 'lucide-react';

export default function TopBar({
  user,
  onSignOut,
  onOpenProfile,
  onOpenAuth,
  onOpenWatchlist,
  onOpenLog,
  onSelectTab,
}) {
  const displayName =
    user?.user_metadata?.display_name ||
    user?.user_metadata?.username ||
    user?.email?.split('@')[0] ||
    'User';

  return (
    <motion.header
      className="top-bar"
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      <div
        className="brand"
        onClick={() => onSelectTab?.('films')}
        style={{ cursor: 'pointer' }}
      >
        <span className="brand-logo-wrap">
          <img src="/logow.png" alt="DailyLog Logo" className="brand-logo" />
        </span>
        <h1>DailyLog</h1>
      </div>

      {user ? (
        <nav className="top-nav">
          <button
            type="button"
            className="nav-link"
            onClick={() => onSelectTab?.('films')}
          >
            <Compass size={15} />
            Films
          </button>
          <button
            type="button"
            className="nav-link"
            onClick={() => onSelectTab?.('diary')}
          >
            <BookOpen size={15} />
            Diary
          </button>
          <button
            type="button"
            className="nav-link"
            onClick={() => onSelectTab?.('feed')}
          >
            <MessageSquare size={15} />
            Feed
          </button>
          <button
            type="button"
            className="nav-link"
            onClick={onOpenWatchlist}
          >
            <Bookmark size={15} />
            Watchlist
          </button>
        </nav>
      ) : null}

      <div className="top-actions">
        {!user ? (
          <div className="top-pill-container">
            <button
              type="button"
              className="pill-btn secondary"
              onClick={onOpenWatchlist}
            >
              <Bookmark size={16} />
              Watchlist
            </button>
            <button
              type="button"
              className="pill-btn primary"
              onClick={() => onOpenAuth('signup')}
            >
              Sign in
            </button>
          </div>
        ) : (
          <>
            <button type="button" className="log-btn" onClick={onOpenLog}>
              <Plus size={16} />
              Log
            </button>

            <button
              type="button"
              className="icon-pill"
              onClick={onOpenProfile}
              title="Profile"
            >
              <div className="mini-avatar">
                {displayName?.[0]?.toUpperCase() || 'U'}
              </div>
              <span style={{ fontSize: 13, fontWeight: 600 }}>{displayName}</span>
              <User size={14} />
            </button>

            <button
              type="button"
              className="pill-btn secondary"
              onClick={onSignOut}
              title="Log Out"
            >
              <LogOut size={15} />
              Log Out
            </button>
          </>
        )}
      </div>
    </motion.header>
  );
}