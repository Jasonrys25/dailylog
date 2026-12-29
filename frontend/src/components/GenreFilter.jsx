import { motion } from 'framer-motion';
import { Filter, Calendar } from 'lucide-react';

const YEARS = ['All', 2026, 2025, 2024, 2023, 2022, 2021, 2020, 2019, 2018, 2017, 2016];

export default function GenreFilter({
  genres,
  selectedGenre,
  selectedYear,
  onSelectGenre,
  onSelectYear,
}) {
  return (
    <motion.div
      className="genre-filter-panel"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="genre-filter-row">
        <div className="genre-filter-label">
          <Filter size={14} />
          <span>Genres</span>
        </div>

        <div className="genre-pills-wrap">
          <button
            type="button"
            className={!selectedGenre ? 'genre-chip active' : 'genre-chip'}
            onClick={() => onSelectGenre(null)}
          >
            All
          </button>

          {genres.map((g) => (
            <button
              key={g.id}
              type="button"
              className={
                String(selectedGenre) === String(g.id)
                  ? 'genre-chip active'
                  : 'genre-chip'
              }
              onClick={() => onSelectGenre(g.id)}
            >
              {g.name}
            </button>
          ))}
        </div>
      </div>

      <div className="genre-filter-row year-row">
        <div className="genre-filter-label">
          <Calendar size={14} />
          <span>Year</span>
        </div>

        <div className="year-pills-wrap">
          {YEARS.map((y) => {
            const isAll = y === 'All';
            const active = isAll
              ? !selectedYear
              : String(selectedYear) === String(y);

            return (
              <button
                key={y}
                type="button"
                className={active ? 'year-chip active' : 'year-chip'}
                onClick={() => onSelectYear(isAll ? null : y)}
              >
                {y}
              </button>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}