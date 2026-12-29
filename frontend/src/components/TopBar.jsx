import { motion } from 'framer-motion';
import { LogOut, User } from 'lucide-react';

export default function TopBar({ user, onSignOut, onOpenProfile }) {
  return (
    <motion.div
      className="top-bar"
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <h1>DailyLog 🎬</h1>
      <div className="user-info">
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
    </motion.div>
  );
}