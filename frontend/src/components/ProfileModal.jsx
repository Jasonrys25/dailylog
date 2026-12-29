import { useState } from 'react';
import { X, Pencil, Camera } from 'lucide-react';

export default function ProfileModal({
  user,
  profile,
  logs,
  watchlist,
  follows,
  likesCount,
  onUpdateProfile,
  onClose,
}) {
  const [editing, setEditing] = useState(false);
  const [displayName, setDisplayName] = useState(
    profile?.display_name || user?.user_metadata?.display_name || ''
  );
  const [username, setUsername] = useState(
    profile?.username ||
      user?.user_metadata?.username ||
      user?.email?.split('@')[0] ||
      ''
  );
  const [avatarUrl, setAvatarUrl] = useState(profile?.avatar_url || '');
  const [bio, setBio] = useState(profile?.bio || '');
  const [saving, setSaving] = useState(false);

  if (!user) return null;

  const currentName =
    profile?.display_name ||
    user?.user_metadata?.display_name ||
    user?.email?.split('@')[0] ||
    'User';

  const currentUsername =
    profile?.username || user?.user_metadata?.username || user?.email?.split('@')[0];

  const currentAvatar = profile?.avatar_url;
  const initial = currentName?.[0]?.toUpperCase() || 'U';
  const myLogs = logs.filter((l) => l.user_id === user.id);
  const followersCount = follows.filter((f) => f.following_id === user.id).length;
  const followingCount = follows.filter((f) => f.follower_id === user.id).length;

  function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      return alert('Please choose an image under 2MB.');
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      setAvatarUrl(reader.result);
    };
    reader.readAsDataURL(file);
  }

  async function handleSave(e) {
    e.preventDefault();
    if (!displayName.trim() || !username.trim()) {
      return alert('Display name and username cannot be empty.');
    }
    setSaving(true);
    await onUpdateProfile({
      displayName: displayName.trim(),
      username: username.trim().replace(/^@/, ''),
      avatarUrl: avatarUrl.trim(),
      bio: bio.trim(),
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

        {currentAvatar ? (
          <img src={currentAvatar} alt={currentName} className="profile-avatar-img" />
        ) : (
          <div className="profile-avatar">{initial}</div>
        )}

        <h2>{currentName}</h2>
        <p className="empty-text">
          @{currentUsername} • {user.email}
        </p>
        {profile?.bio && <p className="profile-bio">{profile.bio}</p>}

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

            <label>
              Bio
              <input
                type="text"
                placeholder="Short movie bio..."
                value={bio}
                onChange={(e) => setBio(e.target.value)}
              />
            </label>

            <label>
              Profile Picture URL
              <input
                type="url"
                placeholder="https://example.com/avatar.jpg"
                value={avatarUrl.startsWith('data:') ? '' : avatarUrl}
                onChange={(e) => setAvatarUrl(e.target.value)}
              />
            </label>

            <label className="upload-btn-label">
              <Camera size={14} />
              Upload Picture from Device
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                style={{ display: 'none' }}
              />
            </label>

            {avatarUrl && (
              <div style={{ textAlign: 'center' }}>
                <img
                  src={avatarUrl}
                  alt="Preview"
                  className="avatar-preview"
                />
              </div>
            )}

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

        <div className="profile-stats-4">
          <div className="stat-box">
            <strong>{myLogs.length}</strong>
            <span>FILMS</span>
          </div>
          <div className="stat-box">
            <strong>{watchlist.length}</strong>
            <span>WATCHLIST</span>
          </div>
          <div className="stat-box">
            <strong>{followersCount}</strong>
            <span>FOLLOWERS</span>
          </div>
          <div className="stat-box">
            <strong>{followingCount}</strong>
            <span>FOLLOWING</span>
          </div>
        </div>
      </div>
    </div>
  );
}