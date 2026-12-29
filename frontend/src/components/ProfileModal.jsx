import { useState } from 'react';
import { X, Pencil } from 'lucide-react';

export default function ProfileModal({
  user,
  logs,
  watchlist,
  likesCount,
  onUpdateProfile,
  onClose,
}) {
  const [editing, setEditing] = useState(false);
  const [displayName, setDisplayName] = useState(
    user?.user_metadata?.display_name || ''
  );
  const [username, setUsername] = useState(
    user?.user_metadata?.username || user?.email?.split('@')[0] || ''
  );
  const [saving, setSaving] = useState(false);

  if (!user) return null;

  const currentDisplayName =
    user?.user_metadata?.display_name ||
    user?.user_metadata?.username ||
    user?.email?.split('@')[0] ||
    'User';

  const currentUsername =
    user?.user_metadata?.username || user?.email?.split('@')[0] || 'user';

  const initial = currentDisplayName?.[0]?.toUpperCase() || 'U';
  const myLogs = logs.filter((l) => l.user_id === user.id);

  async function handleSave(e) {
    e.preventDefault();
    if (!displayName.trim() || !username.trim()) {
      return alert('Display name and username cannot be empty.');
    }
    setSaving(true);
    await onUpdateProfile({
      displayName: displayName.trim(),
      username: username.trim().replace(/^@/, ''),
    });
    setSaving(false);
    setEditing(false);
  }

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
        <h2>{currentDisplayName}</h2>
        <p className="empty-text">@{currentUsername} • {user.email}</p>

        {!editing ? (
          <div style={{ marginTop: 12 }}>
            <button
              type="button"
              className="secondary"
              onClick={() => setEditing(true)}
            >
              <Pencil size={14} />
              Edit Profile
            </button>
          </div>
        ) : (
          <form className="profile-edit-form" onSubmit={handleSave}>
            <label>
              Display Name
              <input
                type="text"
                placeholder="Your display name"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                required
              />
            </label>
            <label>
              Username
              <input
                type="text"
                placeholder="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </label>
            <div className="profile-edit-actions">
              <button type="submit" className="primary-btn" disabled={saving}>
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
              <button
                type="button"
                className="secondary"
                onClick={() => setEditing(false)}
              >
                Cancel
              </button>
            </div>
          </form>
        )}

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