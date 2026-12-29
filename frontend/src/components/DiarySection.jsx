import { motion } from 'framer-motion';
import { Trash2, Star } from 'lucide-react';

export default function DiarySection({ logs, onDeleteLog, currentUserId }) {
  return (
    <section className="panel-section">
      <div className="section-header">
        <h2>Recent Activity & Diary</h2>
        <span className="count-badge">{logs.length} logged</span>
      </div>

      {logs.length === 0 ? (
        <p className="empty-text">
          No movies logged yet. Click a movie poster to rate and review it.
        </p>
      ) : (
        <div className="list-grid">
          {logs.map((log) => (
            <motion.div
              key={log.id}
              className="mini-card"
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              whileHover={{ scale: 1.015 }}
            >
              {log.poster_path && <img src={log.poster_path} alt={log.title} />}
              <div className="mini-card-body">
                <strong>{log.title}</strong>
                <p className="mini-rating">
                  <Star size={12} className="star-icon" />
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