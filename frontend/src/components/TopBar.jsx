import { motion } from 'framer-motion';
import { LogOut, User, Headphones, Bookmark } from 'lucide-react';

export default function TopBar({
  user,
  onSignOut,
  onOpenProfile,
  onOpenAuth,
  onOpenQueue,
}) {
  return (
    <motion.div
      className="top-bar"
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <h1>DailyLog 🎬</h1>

      {!user ? (
        <div className="top-pill-container">
          <button type="button" className="pill-btn secondary" onClick={onOpenQueue}>
            <Headphones size={16} />
            Queue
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
        <div className="user-info">
          <button type="button" className="pill-btn secondary" onClick={onOpenQueue}>
            <Bookmark size={15} />
            Queue
          </button>
          <span>{user.email}</span>
          <button className="secondary" onClick={onOpenProfile}>
            <User size={14} style={{ verticalAlign: 'middle', marginRight: 4 }} />
            Profile
          </button>
          <button className="secondary" onClick={onSignOut}>
            <LogOut size={14} style={{ verticalAlign: 'middle', marginRight: 4 }} />
            Log Out
          </button>
        </div>
      )}
    </motion.div>
  );
}