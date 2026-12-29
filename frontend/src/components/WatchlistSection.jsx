import { motion } from 'framer-motion';
import { Trash2 } from 'lucide-react';

export default function WatchlistSection({ watchlist, onDeleteWatchlist }) {
  return (
    <div className="sidebar-block">
      <div className="section-header">
        <h2>Watchlist</h2>
        <span className="count-badge">{watchlist.length}</span>
      </div>

      {watchlist.length === 0 ? (
        <p className="empty-text">Your watchlist is empty.</p>
      ) : (
        <div className="watchlist-mini-grid">
          {watchlist.map((item) => (
            <motion.div
              key={item.id}
              className="watchlist-mini-item"
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              whileHover={{ y: -4 }}
            >
              {item.poster_path ? (
                <img src={item.poster_path} alt={item.title} />
              ) : (
                <div className="mini-no-poster">No Poster</div>
              )}
              <button
                type="button"
                className="remove-mini-btn"
                onClick={() => onDeleteWatchlist(item.id)}
                title="Remove from watchlist"
              >
                <Trash2 size={12} />
              </button>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}