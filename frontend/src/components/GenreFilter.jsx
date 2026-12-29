import { motion } from 'framer-motion';
import { Filter, Calendar } from 'lucide-react';

const FALLBACK_GENRES = [
  { id: 28, name: 'Action' },
  { id: 12, name: 'Adventure' },
  { id: 16, name: 'Animation' },
  { id: 35, name: 'Comedy' },
  { id: 80, name: 'Crime' },
  { id: 99, name: 'Documentary' },
  { id: 18, name: 'Drama' },
  { id: 10751, name: 'Family' },
  { id: 14, name: 'Fantasy' },
  { id: 36, name: 'History' },
  { id: 27, name: 'Horror' },
  { id: 10402, name: 'Music' },
  { id: 9648, name: 'Mystery' },
  { id: 10749, name: 'Romance' },
  { id: 878, name: 'Science Fiction' },
  { id: 10770, name: 'TV Movie' },
  { id: 53, name: 'Thriller' },
  { id: 10752, name: 'War' },
  { id: 37, name: 'Western' },
];

const YEARS = ['All', 2026, 2025, 2024, 2023, 2022, 2021, 2020, 2019, 2018, 2017, 2016, 2015, 2014, 2013, 2012];

export default function GenreFilter({
  genres = [],
  selectedGenres = [],
  selectedYear,
  onToggleGenre,
  onClearGenres,
  onSelectYear,
}) {
  const displayGenres = genres.length > 0 ? genres : FALLBACK_GENRES;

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
            className={selectedGenres.length === 0 ? 'genre-chip active' : 'genre-chip'}
            onClick={onClearGenres}
          >
            All
          </button>

          {displayGenres.map((g) => {
            const isSelected = selectedGenres.includes(g.id);
            return (
              <button
                key={g.id}
                type="button"
                className={isSelected ? 'genre-chip active' : 'genre-chip'}
                onClick={() => onToggleGenre(g.id)}
              >
                {g.name}
              </button>
            );
          })}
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