import { motion } from 'framer-motion';
import { Trash2, Bookmark } from 'lucide-react';

export default function WatchlistSection({ watchlist, onDeleteWatchlist }) {
  return (
    <section className="panel-section full-page-panel">
      <div className="section-header">
        <h2>My Watchlist</h2>
        <span className="count-badge">{watchlist.length} saved</span>
      </div>

      {watchlist.length === 0 ? (
        <div className="mutual-empty-box">
          <Bookmark size={22} />
          <h3>Your watchlist is empty</h3>
          <p className="empty-text">
            Browse Films and click <strong>Watchlist</strong> on any movie poster to save it here.
          </p>
        </div>
      ) : (
        <div className="watchlist-full-grid">
          {watchlist.map((item) => (
            <motion.div
              key={item.id}
              className="watchlist-full-card"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ y: -4 }}
            >
              <div className="watchlist-poster-wrap">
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
                  <Trash2 size={13} />
                </button>
              </div>
              <div className="watchlist-card-title">{item.title}</div>
            </motion.div>
          ))}
        </div>
      )}
    </section>
  );
}