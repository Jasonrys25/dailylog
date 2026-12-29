import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Star, Clock, Calendar, BookmarkPlus, Heart } from 'lucide-react';

export default function MovieDetailsModal({
  selectedMovie,
  tmdbReviews,
  detailsLoading,
  onClose,
  onAddWatchlist,
  onSubmitDiaryEntry,
  allLogs,
  userEmail,
  isLiked,
  onToggleLike,
}) {
  const [ratingInput, setRatingInput] = useState('4');
  const [reviewInput, setReviewInput] = useState('');

  useEffect(() => {
    setRatingInput('4');
    setReviewInput('');
  }, [selectedMovie?.id]);

  async function handleSave() {
    await onSubmitDiaryEntry(selectedMovie, ratingInput, reviewInput);
    setReviewInput('');
  }

  const movieLogs = selectedMovie
    ? allLogs.filter((l) => l.tmdb_movie_id === selectedMovie.id)
    : [];

  return (
    <AnimatePresence>
      {(selectedMovie || detailsLoading) && (
        <motion.div
          className="modal-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => {
            if (!detailsLoading) onClose();
          }}
        >
          {detailsLoading ? (
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <p className="empty-text" style={{ padding: 28 }}>
                Loading movie details and reviews...
              </p>
            </div>
          ) : (
            selectedMovie && (
              <motion.div
                className="modal-content"
                initial={{ opacity: 0, y: 28, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 22, scale: 0.96 }}
                onClick={(e) => e.stopPropagation()}
              >
                <button className="modal-close secondary" onClick={onClose}>
                  <X size={18} />
                </button>

                {selectedMovie.backdrop && (
                  <div className="modal-backdrop">
                    <img src={selectedMovie.backdrop} alt={selectedMovie.title} />
                  </div>
                )}

                <div className="modal-body">
                  <div className="modal-top">
                    {selectedMovie.poster && (
                      <img
                        className="modal-poster"
                        src={selectedMovie.poster}
                        alt={selectedMovie.title}
                      />
                    )}
                    <div className="modal-info">
                      <h2>{selectedMovie.title}</h2>
                      {selectedMovie.tagline && (
                        <p className="tagline">"{selectedMovie.tagline}"</p>
                      )}

                      <div className="modal-meta">
                        <span className="meta-chip">
                          <Star size={14} className="star-icon" />
                          <strong>{selectedMovie.rating?.toFixed(1) || 'N/A'}</strong> / 10 (
                          {selectedMovie.voteCount || 0} votes)
                        </span>
                        {selectedMovie.runtime > 0 && (
                          <span className="meta-chip">
                            <Clock size={14} />
                            {selectedMovie.runtime} mins
                          </span>
                        )}
                        {selectedMovie.releaseDate && (
                          <span className="meta-chip">
                            <Calendar size={14} />
                            {selectedMovie.releaseDate}
                          </span>
                        )}
                      </div>

                      <div className="genres">
                        {(selectedMovie.genres || []).map((g) => (
                          <span key={g} className="genre-pill">
                            {g}
                          </span>
                        ))}
                      </div>

                      <p className="overview">
                        {selectedMovie.overview || 'No overview available.'}
                      </p>

                      <p className="credits-line">
                        <strong>Director:</strong> {selectedMovie.director}
                      </p>
                      {selectedMovie.cast?.length > 0 && (
                        <p className="credits-line">
                          <strong>Cast:</strong> {selectedMovie.cast.join(', ')}
                        </p>
                      )}

                      <div className="modal-actions">
                        <button
                          type="button"
                          className="primary-btn"
                          onClick={() => onAddWatchlist(selectedMovie)}
                        >
                          <BookmarkPlus size={15} />
                          Add to Watchlist
                        </button>
                        <button
                          type="button"
                          className={isLiked ? 'heart-btn liked' : 'heart-btn'}
                          onClick={() => onToggleLike(selectedMovie)}
                        >
                          <Heart size={15} />
                          {isLiked ? 'Liked' : 'Like'}
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="log-box">
                    <h3>Log & Review this movie</h3>
                    <div className="log-inputs">
                      <input
                        type="number"
                        step="0.5"
                        min="0"
                        max="5"
                        placeholder="Rating (0-5)"
                        value={ratingInput}
                        onChange={(e) => setRatingInput(e.target.value)}
                        style={{ width: 120 }}
                      />
                      <input
                        type="text"
                        placeholder="Write your review..."
                        value={reviewInput}
                        onChange={(e) => setReviewInput(e.target.value)}
                        style={{ flex: 1 }}
                      />
                      <button type="button" className="primary-btn" onClick={handleSave}>
                        Save Log
                      </button>
                    </div>
                  </div>

                  <div className="reviews-section">
                    <h3>DailyLog User Reviews ({movieLogs.length})</h3>
                    {movieLogs.length === 0 ? (
                      <p className="empty-text">
                        No DailyLog users have reviewed this movie yet.
                      </p>
                    ) : (
                      <div className="reviews-list">
                        {movieLogs.map((l) => (
                          <div key={l.id} className="review-card">
                            <div className="review-header">
                              <div className="review-user">
                                {l.user_avatar && (
                                  <img
                                    src={l.user_avatar}
                                    alt={l.user_email}
                                    className="review-avatar"
                                  />
                                )}
                                <strong>{l.user_email || userEmail}</strong>
                              </div>
                              <span className="review-score">
                                <Star size={12} className="star-icon" />
                                {l.rating}/5
                              </span>
                            </div>
                            <p className="review-content">
                              {l.review || 'No review text.'}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="reviews-section">
                    <h3>Real Reviews from TMDB ({tmdbReviews?.length || 0})</h3>
                    {!tmdbReviews || tmdbReviews.length === 0 ? (
                      <p className="empty-text">
                        No written reviews on TMDB for this movie yet.
                      </p>
                    ) : (
                      <div className="reviews-list">
                        {tmdbReviews.map((rev) => (
                          <div key={rev.id} className="review-card">
                            <div className="review-header">
                              <strong>{rev.author}</strong>
                              {rev.rating && (
                                <span className="review-score">
                                  <Star size={12} className="star-icon" />
                                  {rev.rating}/10
                                </span>
                              )}
                            </div>
                            <p className="review-content">
                              {rev.content.length > 450
                                ? `${rev.content.slice(0, 450)}...`
                                : rev.content}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            )
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}