import { motion } from 'framer-motion';
import { Trash2 } from 'lucide-react';

export default function WatchlistSection({ watchlist, onDeleteWatchlist }) {
  return (
    <>
      <h2 className="section-title">My Watchlist ({watchlist.length})</h2>
      {watchlist.length === 0 ? (
        <p className="empty-text">Your watchlist is empty.</p>
      ) : (
        <div className="list-grid">
          {watchlist.map((item) => (
            <motion.div
              key={item.id}
              className="mini-card"
              initial={{ opacity: 0, x: 14 }}
              animate={{ opacity: 1, x: 0 }}
              whileHover={{ scale: 1.02 }}
            >
              {item.poster_path && <img src={item.poster_path} alt={item.title} />}
              <div style={{ flex: 1 }}>
                <strong>{item.title}</strong>
              </div>
              <button className="secondary" onClick={() => onDeleteWatchlist(item.id)}>
                <Trash2 size={14} />
              </button>
            </motion.div>
          ))}
        </div>
      )}
    </>
  );
}