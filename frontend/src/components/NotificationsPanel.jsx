import { motion } from 'framer-motion';
import { Bell, Heart, MessageCircle, UserPlus, CheckCheck, X } from 'lucide-react';

export default function NotificationsPanel({
  notifications = [],
  onClose,
  onMarkAllRead,
}) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <motion.div
        className="notifications-panel"
        initial={{ opacity: 0, y: 18, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 14 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="notifications-header">
          <div className="notifications-title">
            <Bell size={17} />
            <h3>Notifications</h3>
          </div>
          <div className="notifications-header-actions">
            {notifications.some((n) => !n.is_read) && (
              <button
                type="button"
                className="secondary"
                style={{ padding: '5px 9px', fontSize: 11 }}
                onClick={onMarkAllRead}
              >
                <CheckCheck size={13} />
                Mark all read
              </button>
            )}
            <button type="button" className="secondary" onClick={onClose}>
              <X size={16} />
            </button>
          </div>
        </div>

        {notifications.length === 0 ? (
          <div className="notifications-empty">
            <Bell size={24} />
            <p>No notifications yet.</p>
            <span>Follows, likes on your posts, and replies will appear here.</span>
          </div>
        ) : (
          <div className="notifications-list">
            {notifications.map((n) => {
              const Icon =
                n.type === 'follow'
                  ? UserPlus
                  : n.type === 'post_like'
                  ? Heart
                  : MessageCircle;

              return (
                <div
                  key={n.id}
                  className={n.is_read ? 'notification-item' : 'notification-item unread'}
                >
                  <div className="notification-avatar-wrap">
                    {n.actor_avatar ? (
                      <img
                        src={n.actor_avatar}
                        alt={n.actor_name}
                        className="notification-avatar"
                      />
                    ) : (
                      <div className="notification-avatar-fallback">
                        {(n.actor_name || 'U')?.[0]?.toUpperCase()}
                      </div>
                    )}
                    <span className="notification-type-badge">
                      <Icon size={11} />
                    </span>
                  </div>

                  <div className="notification-body">
                    <p className="notification-message">
                      {n.message || 'New activity'}
                    </p>
                    <span className="notification-time">
                      {new Date(n.created_at).toLocaleString()}
                    </span>
                  </div>

                  {!n.is_read && <span className="notification-dot" />}
                </div>
              );
            })}
          </div>
        )}
      </motion.div>
    </div>
  );
}