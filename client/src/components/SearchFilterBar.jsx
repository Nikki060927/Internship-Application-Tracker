import React from 'react';
import { Search, LayoutGrid, Table2, X } from 'lucide-react';
import './SearchFilterBar.css';

export default function SearchFilterBar({
  searchValue,
  onSearchChange,
  searchPlaceholder = 'Search...',
  filters = [],
  sortValue,
  onSortChange,
  sortOptions = [],
  viewMode,
  onViewModeChange,
}) {
  return (
    <div className="search-filter-bar">
      <div className="search-input-wrap">
        <Search size={17} className="search-input-icon" aria-hidden="true" />
        <input
          type="text"
          className="search-input"
          value={searchValue}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={searchPlaceholder}
          aria-label={searchPlaceholder}
        />
        {searchValue && (
          <button
            type="button"
            className="search-clear-btn"
            onClick={() => onSearchChange('')}
            aria-label="Clear search"
          >
            <X size={15} />
          </button>
        )}
      </div>

      <div className="filter-controls-group">
        {filters.map((filter) => (
          <select
            key={filter.key}
            className="filter-select"
            value={filter.value}
            onChange={(e) => filter.onChange(e.target.value)}
            aria-label={filter.label}
          >
            {filter.options.map((opt) => {
              const val = typeof opt === 'string' ? opt : opt.value;
              const lbl = typeof opt === 'string' ? opt : opt.label;
              return (
                <option key={val} value={val}>
                  {lbl}
                </option>
              );
            })}
          </select>
        ))}

        {sortOptions.length > 0 && onSortChange && (
          <select
            className="filter-select"
            value={sortValue}
            onChange={(e) => onSortChange(e.target.value)}
            aria-label="Sort items"
          >
            {sortOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        )}

        {onViewModeChange && (
          <div className="view-toggle" role="group" aria-label="View mode">
            <button
              type="button"
              className={`view-toggle-btn ${viewMode === 'card' ? 'active' : ''}`}
              onClick={() => onViewModeChange('card')}
              aria-label="Card view"
              title="Card view"
            >
              <LayoutGrid size={16} />
            </button>
            <button
              type="button"
              className={`view-toggle-btn ${viewMode === 'table' ? 'active' : ''}`}
              onClick={() => onViewModeChange('table')}
              aria-label="Table view"
              title="Table view"
            >
              <Table2 size={16} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

