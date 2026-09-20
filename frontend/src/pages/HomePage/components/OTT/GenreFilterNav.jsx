import React from 'react';
import { ottCategories } from './ottCoursesData';

const GenreFilterNav = ({ activeCategory, onSelectCategory }) => {
  return (
    <nav className="ott-genre-nav" aria-label="Course Category Filters">
      <div className="ott-genre-list">
        {ottCategories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            className={`ott-genre-pill ${activeCategory === cat.id ? 'active' : ''}`}
            onClick={() => onSelectCategory(cat.id)}
          >
            {cat.label}
          </button>
        ))}
      </div>
    </nav>
  );
};

export default GenreFilterNav;
