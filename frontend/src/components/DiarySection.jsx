import { motion } from 'framer-motion';
import { Trash2 } from 'lucide-react';

export default function DiarySection({ logs, onDeleteLog, currentUserId }) {
  return (
    <>
      <h2 className="section-title">My Diary ({logs.length})</h2>
      {logs.length === 0 ? (
        <p className="empty-text">No movies logged yet. Click a movie to rate & review.</p>
      ) : (
        <div className="list-grid">
          {logs.map((log) => (
            <motion.div
              key={log.id}
              className="mini-card"
              initial={{ opacity: 0, x: -14 }}
              animate={{ opacity: 1, x: 0 }}
              whileHover={{ scale: 1.02 }}
            >
              {log.poster_path && <img src={log.poster_path} alt={log.title} />}
              <div style={{ flex: 1 }}>
                <strong>{log.title}</strong>
                <p>
                  ⭐ {log.rating ?? 'N/A'} — {log.review || 'No review'}
                </p>
              </div>
              {log.user_id === currentUserId && (
                <button className="secondary" onClick={() => onDeleteLog(log.id)}>
                  <Trash2 size={14} />
                </button>
              )}
            </motion.div>
          ))}
        </div>
      )}
    </>
  );
}