import { X } from 'lucide-react';

export default function ProfileModal({
  user,
  logs,
  watchlist,
  likesCount,
  onClose,
}) {
  if (!user) return null;
  const initial = user.email?.[0]?.toUpperCase() || 'U';
  const myLogs = logs.filter((l) => l.user_id === user.id);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content profile-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <button type="button" className="modal-close secondary" onClick={onClose}>
          <X size={18} />
        </button>

        <div className="profile-avatar">{initial}</div>
        <h2>{user.email}</h2>
        <p className="empty-text">DailyLog Member</p>

        <div className="profile-stats">
          <div className="stat-box">
            <strong>{myLogs.length}</strong>
            <span>FILMS</span>
          </div>
          <div className="stat-box">
            <strong>{watchlist.length}</strong>
            <span>WATCHLIST</span>
          </div>
          <div className="stat-box">
            <strong>{likesCount}</strong>
            <span>LIKES</span>
          </div>
        </div>
      </div>
    </div>
  );
}