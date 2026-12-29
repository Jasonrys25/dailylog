import { motion } from 'framer-motion';
import { ArrowDown, Plus, Sparkles } from 'lucide-react';

export default function HeroShowcase({ movies, onScrollDown, onOpenLog }) {
  const featured = movies.slice(0, 5);
  const rotations = [-12, -6, 0, 6, 12];
  const offsets = [24, 10, 0, 10, 24];

  return (
    <motion.section
      className="hero-showcase"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
    >
      <div className="hero-top-row">
        <span className="hero-badge">
          <Sparkles size={13} />
          DailyLog — Movie Diary & Community
        </span>
      </div>

      <h2 className="hero-title">
        A place to display your
        <br />
        <span>cinematic masterpiece.</span>
      </h2>

      <p className="hero-subtitle">
        Track what you watch, rate and review films, build your watchlist, and follow friends.
      </p>

      {/* Fanned colorful movie posters like the reference image */}
      <div className="hero-fan-stage">
        {(featured.length > 0
          ? featured
          : [1, 2, 3, 4, 5].map((n) => ({ id: n, title: `Movie ${n}` }))
        ).map((movie, idx) => (
          <motion.div
            key={movie.id || idx}
            className="hero-fan-card"
            style={{
              zIndex: 10 - Math.abs(2 - idx),
              marginLeft: idx === 0 ? 0 : -26,
            }}
            initial={{ opacity: 0, y: 40, rotate: 0 }}
            animate={{
              opacity: 1,
              y: offsets[idx] || 0,
              rotate: rotations[idx] || 0,
            }}
            transition={{ duration: 0.45, delay: idx * 0.07 }}
            whileHover={{
              scale: 1.08,
              rotate: 0,
              y: -10,
              zIndex: 30,
            }}
          >
            {movie.poster ? (
              <img src={movie.poster} alt={movie.title} />
            ) : (
              <div className="hero-fan-placeholder" />
            )}
          </motion.div>
        ))}
      </div>

      <div className="hero-cta-row">
        <button type="button" className="hero-cta-primary" onClick={onOpenLog}>
          <Plus size={16} />
          Log a Movie
        </button>
        <button type="button" className="hero-cta-secondary" onClick={onScrollDown}>
          <ArrowDown size={15} />
          Explore Trending
        </button>
      </div>
    </motion.section>
  );
}