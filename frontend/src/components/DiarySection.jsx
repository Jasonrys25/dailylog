import { motion } from 'framer-motion';
import { Trash2, Star, BookOpen } from 'lucide-react';

export default function DiarySection({ logs, onDeleteLog, currentUserId }) {
  return (
    <section className="full-page-panel">
      <div className="section-header">
        <h2>My Diary</h2>
        <span className="count-badge">{logs.length} logged</span>
      </div>

      {logs.length === 0 ? (
        <div className="empty-state-box">
          <BookOpen size={24} />
          <h3>No movies logged yet</h3>
          <p className="empty-text">
            Click any movie poster to rate and review it.
          </p>
        </div>
      ) : (
        <div className="list-grid">
          {logs.map((log) => (
            <motion.div
              key={log.id}
              className="mini-card"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              {log.poster_path && <img src={log.poster_path} alt={log.title} />}
              <div className="mini-card-body">
                <strong>{log.title}</strong>
                <p className="mini-rating">
                  <Star size={13} className="star-icon" />
                  {log.rating ?? 'N/A'} / 5
                </p>
                <p className="mini-review">{log.review || 'No review'}</p>
              </div>
              {(!currentUserId || log.user_id === currentUserId) && onDeleteLog && (
                <button
                  type="button"
                  className="secondary icon-only"
                  onClick={() => onDeleteLog(log.id)}
                  title="Delete log"
                >
                  <Trash2 size={14} />
                </button>
              )}
            </motion.div>
          ))}
        </div>
      )}
    </section>
  );
}