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

const DECADES = [
  { label: 'All', value: null },
  { label: '2020s', value: 2020 },
  { label: '2010s', value: 2010 },
  { label: '2000s', value: 2000 },
  { label: '1990s', value: 1990 },
  { label: '1980s', value: 1980 },
  { label: '1970s', value: 1970 },
  { label: '1960s', value: 1960 },
  { label: '1950s', value: 1950 },
  { label: '1940s', value: 1940 },
  { label: '1930s', value: 1930 },
  { label: '1920s', value: 1920 },
  { label: 'Pre-1920', value: 'pre-1920' },
];

// Generate years from 2026 down to 1900
const ALL_YEARS = Array.from({ length: 2026 - 1900 + 1 }, (_, i) => 2026 - i);

export default function GenreFilter({
  genres = [],
  selectedGenres = [],
  selectedYear,
  selectedDecade,
  onToggleGenre,
  onClearGenres,
  onSelectYear,
  onSelectDecade,
}) {
  const displayGenres = genres.length > 0 ? genres : FALLBACK_GENRES;

  return (
    <motion.div
      className="genre-filter-panel"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
    >
      {/* Genres */}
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

      {/* Decades */}
      <div className="genre-filter-row year-row">
        <div className="genre-filter-label">
          <Calendar size={14} />
          <span>Decade</span>
        </div>

        <div className="year-pills-wrap">
          {DECADES.map((d) => {
            const active =
              d.value === null
                ? !selectedDecade && !selectedYear
                : String(selectedDecade) === String(d.value) && !selectedYear;

            return (
              <button
                key={d.label}
                type="button"
                className={active ? 'year-chip active' : 'year-chip'}
                onClick={() => onSelectDecade(d.value)}
              >
                {d.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Specific Year (scrollable 1900–2026) */}
      <div className="genre-filter-row year-row">
        <div className="genre-filter-label">
          <Calendar size={14} />
          <span>Year</span>
        </div>

        <div className="year-pills-wrap year-scroll-row">
          <button
            type="button"
            className={!selectedYear ? 'year-chip active' : 'year-chip'}
            onClick={() => onSelectYear(null)}
          >
            All Years
          </button>

          {ALL_YEARS.map((y) => {
            const active = String(selectedYear) === String(y);
            return (
              <button
                key={y}
                type="button"
                className={active ? 'year-chip active' : 'year-chip'}
                onClick={() => onSelectYear(y)}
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