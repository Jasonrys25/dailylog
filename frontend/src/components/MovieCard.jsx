import { motion } from 'framer-motion';
import { BookmarkPlus, Heart, Star } from 'lucide-react';

export default function MovieCard({
  movie,
  index,
  isLiked,
  onToggleLike,
  onOpenDetails,
  onAddWatchlist,
}) {
  return (
    <motion.div
      className="movie-card"
      onClick={() => onOpenDetails(movie.id)}
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.92 }}
      transition={{ duration: 0.28, delay: index * 0.02 }}
      whileHover={{ y: -6, scale: 1.02 }}
    >
      {movie.poster ? (
        <img src={movie.poster} alt={movie.title} />
      ) : (
        <div className="no-poster">No Poster</div>
      )}

      <div className="movie-overlay">
        <h3>{movie.title}</h3>
        <p className="movie-meta-line">
          <span>{movie.releaseDate?.slice(0, 4) || 'N/A'}</span>
          <span>
            <Star size={12} className="star-icon" />
            {movie.rating ? movie.rating.toFixed(1) : 'N/A'}
          </span>
        </p>
        <div className="card-actions">
          <button
            type="button"
            className={isLiked ? 'heart-btn liked' : 'heart-btn'}
            onClick={(e) => {
              e.stopPropagation();
              onToggleLike(movie);
            }}
            title="Like"
          >
            <Heart size={13} />
          </button>
          <button
            type="button"
            className="watch-btn"
            onClick={(e) => {
              e.stopPropagation();
              onAddWatchlist(movie);
            }}
            title="Add to Watchlist"
          >
            <BookmarkPlus size={13} />
            Watchlist
          </button>
        </div>
      </div>
    </motion.div>
  );
}