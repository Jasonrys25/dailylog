export default function ProfileModal({ user, logs, watchlist, likesCount, onClose }) {
  if (!user) return null;
  const initial = user.email?.[0]?.toUpperCase() || 'U';
  const myLogs = logs.filter((l) => l.user_id === user.id);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content profile-modal" onClick={(e) => e.stopPropagation()}>
        <div className="profile-avatar">{initial}</div>
        <h2 style={{ margin: '0 0 4px' }}>{user.email}</h2>
        <p className="empty-text">DailyLog Member</p>

        <div className="profile-stats">
          <div className="stat-box">
            <strong>{myLogs.length}</strong>
            <span>Diary</span>
          </div>
          <div className="stat-box">
            <strong>{watchlist.length}</strong>
            <span>Watchlist</span>
          </div>
          <div className="stat-box">
            <strong>{likesCount}</strong>
            <span>Likes</span>
          </div>
        </div>

        <div style={{ marginTop: 18 }}>
          <button className="secondary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}