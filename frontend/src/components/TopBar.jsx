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
  Search,
  Bell,
} from 'lucide-react';

export default function TopBar({
  user,
  profile,
  activeTab,
  unreadCount,
  unreadNotifications = 0,
  query,
  setQuery,
  onSearch,
  onSignOut,
  onOpenProfile,
  onOpenAuth,
  onOpenWatchlist,
  onOpenNotifications,
  onOpenLog,
  onSelectTab,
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
    { id: 'watchlist', label: 'Watchlist', icon: Bookmark },
    { id: 'feed', label: 'Feed', icon: MessageSquare },
    { id: 'people', label: 'People', icon: Users },
    { id: 'messages', label: 'Messages', icon: MessageCircle, badge: unreadCount },
  ];

  return (
    <motion.header
      className="top-bar"
      initial={{ opacity: 0, y: -14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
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
                <Icon size={14} />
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
              <Bookmark size={15} />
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
            <form className="top-search-form" onSubmit={onSearch}>
              <Search size={14} className="top-search-icon" />
              <input
                type="text"
                placeholder="Search films..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="top-search-input"
              />
            </form>

            <button
              type="button"
              className="notification-bell-btn"
              onClick={onOpenNotifications}
              title="Notifications"
            >
              <Bell size={16} />
              {unreadNotifications > 0 && (
                <span className="notification-bell-badge">
                  {unreadNotifications > 9 ? '9+' : unreadNotifications}
                </span>
              )}
            </button>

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