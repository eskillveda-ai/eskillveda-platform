import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const Pagination = ({ currentPage, setPage, totalPages }) => {
  const goToPage = (page) => {
    if (page >= 1 && page <= totalPages) {
      setPage(page);
    }
  };

  if (totalPages <= 1) return null;

  return (
    <nav aria-label="Pagination" className="flex items-center justify-center gap-1.5 flex-wrap my-4">
      {/* Prev Page Button */}
      <button
        type="button"
        onClick={() => goToPage(currentPage - 1)}
        disabled={currentPage === 1}
        className="min-w-9 h-9 px-2 rounded-lg text-sm font-semibold flex items-center justify-center border border-border-subtle bg-bg-card text-text-secondary hover:text-text-primary hover:bg-bg-surface disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        aria-label="Previous Page"
      >
        <ChevronLeft size={16} />
      </button>

      {/* First Page */}
      <button
        type="button"
        onClick={() => goToPage(1)}
        className={`min-w-9 h-9 px-3 rounded-lg text-sm font-semibold flex items-center justify-center transition-all ${
          currentPage === 1
            ? 'bg-brand-blue-600 text-white shadow-xs'
            : 'border border-border-subtle bg-bg-card text-text-primary hover:bg-bg-surface hover:border-brand-blue-500/40'
        }`}
        aria-label="Page 1"
      >
        1
      </button>

      {totalPages > 5 && currentPage > 3 && (
        <span key="start-ellipsis" className="px-2 text-text-muted text-sm select-none">
          ...
        </span>
      )}

      {Array.from({ length: totalPages }, (_, i) => i + 1)
        .filter((page) => {
          if (page === 1 || page === totalPages) return false;
          if (currentPage <= 3) return page <= 4;
          if (currentPage >= totalPages - 2) return page >= totalPages - 3;
          return Math.abs(page - currentPage) <= 1;
        })
        .map((page) => (
          <button
            key={page}
            type="button"
            onClick={() => goToPage(page)}
            className={`min-w-9 h-9 px-3 rounded-lg text-sm font-semibold flex items-center justify-center transition-all ${
              currentPage === page
                ? 'bg-brand-blue-600 text-white shadow-xs'
                : 'border border-border-subtle bg-bg-card text-text-primary hover:bg-bg-surface hover:border-brand-blue-500/40'
            }`}
            aria-label={`Page ${page}`}
          >
            {page}
          </button>
        ))}

      {totalPages > 5 && currentPage < totalPages - 2 && (
        <span key="end-ellipsis" className="px-2 text-text-muted text-sm select-none">
          ...
        </span>
      )}

      {/* Last Page */}
      <button
        type="button"
        onClick={() => goToPage(totalPages)}
        className={`min-w-9 h-9 px-3 rounded-lg text-sm font-semibold flex items-center justify-center transition-all ${
          currentPage === totalPages
            ? 'bg-brand-blue-600 text-white shadow-xs'
            : 'border border-border-subtle bg-bg-card text-text-primary hover:bg-bg-surface hover:border-brand-blue-500/40'
        }`}
        aria-label={`Page ${totalPages}`}
      >
        {totalPages}
      </button>

      {/* Next Page Button */}
      <button
        type="button"
        onClick={() => goToPage(currentPage + 1)}
        disabled={currentPage === totalPages}
        className="min-w-9 h-9 px-2 rounded-lg text-sm font-semibold flex items-center justify-center border border-border-subtle bg-bg-card text-text-secondary hover:text-text-primary hover:bg-bg-surface disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        aria-label="Next Page"
      >
        <ChevronRight size={16} />
      </button>
    </nav>
  );
};

export default Pagination;