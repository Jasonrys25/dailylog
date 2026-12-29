import { motion } from 'framer-motion';
import { BookmarkPlus, Heart } from 'lucide-react';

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
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ duration: 0.3, delay: index * 0.03 }}
    >
      {movie.poster ? (
        <img src={movie.poster} alt={movie.title} />
      ) : (
        <div className="no-poster">No Poster</div>
      )}

      <div className="movie-overlay">
        <h3>{movie.title}</h3>
        <p>
          {movie.releaseDate?.slice(0, 4) || 'N/A'} • ⭐{' '}
          {movie.rating ? movie.rating.toFixed(1) : 'N/A'}
        </p>
        <div className="card-actions">
          <button
            className={isLiked ? 'heart-btn liked' : 'heart-btn'}
            onClick={(e) => {
              e.stopPropagation();
              onToggleLike(movie);
            }}
          >
            <Heart size={13} style={{ verticalAlign: 'middle' }} />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onAddWatchlist(movie);
            }}
          >
            <BookmarkPlus size={13} style={{ verticalAlign: 'middle' }} /> Watch
          </button>
        </div>
      </div>
    </motion.div>
  );
}