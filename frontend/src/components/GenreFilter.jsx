import { motion } from 'framer-motion';
import { Filter, Calendar, Flame, Star, RotateCcw } from 'lucide-react';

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

const ALL_YEARS = Array.from({ length: 2026 - 1900 + 1 }, (_, i) => 2026 - i);

export default function GenreFilter({
  genres = [],
  selectedGenres = [],
  selectedYear,
  selectedDecade,
  sortBy = 'popular',
  onToggleGenre,
  onClearGenres,
  onSelectYear,
  onSelectDecade,
  onSelectSort,
  onResetAll,
}) {
  const displayGenres = genres.length > 0 ? genres : FALLBACK_GENRES;
  const hasAnyFilter =
    selectedGenres.length > 0 ||
    Boolean(selectedYear) ||
    Boolean(selectedDecade) ||
    sortBy !== 'popular';

  return (
    <motion.aside
      className="filter-sidebar"
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.22 }}
    >
      <div className="filter-sidebar-header">
        <div className="filter-sidebar-title">
          <Filter size={13} />
          <span>Discover Filters</span>
        </div>
        {hasAnyFilter && (
          <button
            type="button"
            className="filter-reset-link"
            onClick={onResetAll}
            title="Reset all filters"
          >
            <RotateCcw size={11} />
            Reset
          </button>
        )}
      </div>

      {/* Sort Order - Compact 2-column */}
      <div className="filter-block">
        <div className="filter-block-label">Sort By</div>
        <div className="sort-toggle-group">
          <button
            type="button"
            className={sortBy === 'popular' ? 'sort-pill active' : 'sort-pill'}
            onClick={() => onSelectSort('popular')}
          >
            <Flame size={12} />
            Popular
          </button>
          <button
            type="button"
            className={sortBy === 'rating' ? 'sort-pill active' : 'sort-pill'}
            onClick={() => onSelectSort('rating')}
          >
            <Star size={12} />
            Top Rated
          </button>
        </div>
      </div>

      {/* Genres */}
      <div className="filter-block">
        <div className="filter-block-label">Genres</div>
        <div className="sidebar-chip-wrap">
          <button
            type="button"
            className={selectedGenres.length === 0 ? 'side-chip active' : 'side-chip'}
            onClick={onClearGenres}
          >
            All
          </button>
          {displayGenres.map((g) => {
            const active = selectedGenres.includes(g.id);
            return (
              <button
                key={g.id}
                type="button"
                className={active ? 'side-chip active' : 'side-chip'}
                onClick={() => onToggleGenre(g.id)}
              >
                {g.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Decade */}
      <div className="filter-block">
        <div className="filter-block-label">
          <Calendar size={12} />
          Decade
        </div>
        <div className="sidebar-decade-grid">
          {DECADES.map((d) => {
            const active =
              d.value === null
                ? !selectedDecade && !selectedYear
                : String(selectedDecade) === String(d.value) && !selectedYear;

            return (
              <button
                key={d.label}
                type="button"
                className={active ? 'side-chip active' : 'side-chip'}
                onClick={() => onSelectDecade(d.value)}
              >
                {d.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Year */}
      <div className="filter-block">
        <div className="filter-block-label">
          <Calendar size={12} />
          Year (1900–2026)
        </div>
        <div className="sidebar-year-scroll">
          <button
            type="button"
            className={!selectedYear ? 'side-chip active year-all-chip' : 'side-chip year-all-chip'}
            onClick={() => onSelectYear(null)}
          >
            All Years
          </button>
          {ALL_YEARS.map((y) => (
            <button
              key={y}
              type="button"
              className={
                String(selectedYear) === String(y) ? 'side-chip active' : 'side-chip'
              }
              onClick={() => onSelectYear(y)}
            >
              {y}
            </button>
          ))}
        </div>
      </div>
    </motion.aside>
  );
}