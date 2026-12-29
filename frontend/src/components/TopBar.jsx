import { motion } from 'framer-motion';
import {
  LogOut,
  Bookmark,
  Plus,
  Compass,
  BookOpen,
  MessageSquare,
  Users,
  MessageCircle,
} from 'lucide-react';

export default function TopBar({
  user,
  profile,
  unreadCount,
  onSignOut,
  onOpenProfile,
  onOpenAuth,
  onOpenWatchlist,
  onOpenLog,
  onSelectTab,
  activeTab,
}) {
  const displayName =
    profile?.display_name ||
    user?.user_metadata?.display_name ||
    user?.email?.split('@')[0] ||
    'User';

  const avatar = profile?.avatar_url;

  const navItems = [
    { id: 'films', label: 'Films', icon: Compass },
    { id: 'diary', label: 'Diary', icon: BookOpen },
    { id: 'feed', label: 'Feed', icon: MessageSquare },
    { id: 'people', label: 'People', icon: Users },
    { id: 'messages', label: 'Messages', icon: MessageCircle, badge: unreadCount },
  ];

  return (
    <motion.header
      className="top-bar"
      initial={{ opacity: 0, y: -18 }}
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
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={isActive ? 'nav-link active' : 'nav-link'}
                onClick={() => onSelectTab?.(item.id)}
              >
                <Icon size={15} />
                {item.label}
                {item.badge > 0 && <span className="nav-badge">{item.badge}</span>}
              </button>
            );
          })}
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
              <Plus size={15} />
              Log
            </button>

            <button
              type="button"
              className="icon-pill"
              onClick={onOpenProfile}
              title="Profile"
            >
              {avatar ? (
                <img src={avatar} alt={displayName} className="mini-avatar-img" />
              ) : (
                <div className="mini-avatar">
                  {displayName?.[0]?.toUpperCase() || 'U'}
                </div>
              )}
              <span className="top-username">{displayName}</span>
            </button>

            <button
              type="button"
              className="pill-btn secondary logout-btn"
              onClick={onSignOut}
              title="Log Out"
            >
              <LogOut size={15} />
            </button>
          </>
        )}
      </div>
    </motion.header>
  );
}