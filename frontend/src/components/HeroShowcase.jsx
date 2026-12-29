import { motion } from 'framer-motion';
import { ArrowDown } from 'lucide-react';

export default function HeroShowcase({ movies, onScrollDown, onOpenLog, onOpenMovie }) {
  const featured = movies.slice(0, 5);
  const rotations = [-14, -7, 0, 7, 14];
  const offsets = [22, 8, 0, 8, 22];

  return (
    <motion.section
      className="hero-showcase"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
    >
      <div className="hero-mini-tag">
        <span className="hero-mini-dot" />
        DailyLog
      </div>

      <h2 className="hero-title">
        A place to display your
        <br />
        masterpiece.
      </h2>

      <div className="hero-fan-stage">
        {(featured.length > 0
          ? featured
          : [1, 2, 3, 4, 5].map((n) => ({ id: n, title: `Film ${n}` }))
        ).map((movie, idx) => (
          <motion.div
            key={movie.id || idx}
            className="hero-fan-card"
            role="button"
            tabIndex={0}
            title={`Open ${movie.title}`}
            onClick={() => onOpenMovie?.(movie.id)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onOpenMovie?.(movie.id);
              }
            }}
            style={{
              zIndex: 10 - Math.abs(2 - idx),
              marginLeft: idx === 0 ? 0 : -28,
            }}
            initial={{ opacity: 0, y: 45, rotate: 0 }}
            animate={{
              opacity: 1,
              y: offsets[idx] || 0,
              rotate: rotations[idx] || 0,
            }}
            transition={{ duration: 0.45, delay: idx * 0.07 }}
            whileHover={{
              scale: 1.1,
              rotate: 0,
              y: -14,
              zIndex: 30,
            }}
            whileTap={{ scale: 0.98 }}
          >
            {movie.poster ? (
              <img src={movie.poster} alt={movie.title} />
            ) : (
              <div className="hero-fan-placeholder" />
            )}
          </motion.div>
        ))}
      </div>

      <div className="hero-actions">
        <button type="button" className="hero-pill-btn" onClick={onOpenLog}>
          Start logging — it's free
        </button>
        <button type="button" className="hero-scroll-link" onClick={onScrollDown}>
          Explore films
          <ArrowDown size={14} />
        </button>
      </div>
    </motion.section>
  );
}