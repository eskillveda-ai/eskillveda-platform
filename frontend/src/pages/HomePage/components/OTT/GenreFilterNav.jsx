import React from 'react';
import { ottCategories } from './ottCoursesData';
import { cn } from '../../../../lib/utils';
import { Sparkles, TrendingUp, Cpu, Code2, Palette, Server, Layers, FlaskConical, Bot, Atom } from 'lucide-react';

const iconMap = {
  all: Layers,
  trending: TrendingUp,
  'life-science': FlaskConical,
  ai: Cpu,
  robotics: Bot,
  quantum: Atom,
  web: Code2,
  design: Palette,
  cloud: Server,
};

const GenreFilterNav = ({ activeCategory, onSelectCategory }) => {
  return (
    <nav
      className="w-full py-4 border-b border-[var(--color-border-subtle)] bg-[var(--color-bg-canvas)] transition-colors"
      aria-label="Course Category Filters"
    >
      <div className="container-fluid">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
          {ottCategories.map((cat) => {
            const isActive = activeCategory === cat.id;
            const IconComponent = iconMap[cat.id] || Sparkles;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelectCategory(cat.id)}
                className={cn(
                  'inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-medium whitespace-nowrap transition-all duration-150 cursor-pointer select-none shrink-0',
                  'focus-visible:outline-2 focus-visible:outline-[var(--color-primary)]',
                  isActive
                    ? 'bg-[var(--color-primary)] text-white shadow-sm font-semibold'
                    : 'bg-[var(--color-bg-surface)] text-[var(--color-text-secondary)] border border-[var(--color-border-subtle)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-bg-elevated)] hover:border-[var(--color-border-strong)]'
                )}
              >
                <IconComponent size={15} className="shrink-0" />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
};

export default GenreFilterNav;
