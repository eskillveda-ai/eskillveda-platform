import React, { useState, useMemo, useEffect, useRef } from 'react';
import { 
  BookOpen, 
  Search, 
  Sparkles, 
  Star, 
  Clock, 
  Play, 
  Info, 
  Filter, 
  SlidersHorizontal, 
  Layers, 
  GraduationCap, 
  Cpu, 
  Globe, 
  Cloud, 
  Palette, 
  Database,
  X,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Tag
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { ottCoursesData, ottCategories } from '../HomePage/components/OTT/ottCoursesData';
import CoursePreviewModal from '../HomePage/components/OTT/CoursePreviewModal';
import { Button, Badge, Select } from '../../components/ui';
import { cn } from '../../lib/utils';
import toast from 'react-hot-toast';

const categoryIcons = {
  all: Layers,
  ai: Cpu,
  web: Globe,
  cloud: Cloud,
  design: Palette,
  programming: Database,
  data: Database
};

const Courses = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedLevel, setSelectedLevel] = useState('all');
  const [selectedPrice, setSelectedPrice] = useState('all');
  const [sortBy, setSortBy] = useState('trending');
  const [selectedPreviewCourse, setSelectedPreviewCourse] = useState(null);
  const [enrolledCourseIds, setEnrolledCourseIds] = useState([]);

  // Category Pills Horizontal Scroll State
  const pillsScrollRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const checkPillsScroll = () => {
    if (pillsScrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = pillsScrollRef.current;
      setCanScrollLeft(scrollLeft > 4);
      setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 4);
    }
  };

  useEffect(() => {
    checkPillsScroll();
    const handleResize = () => checkPillsScroll();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const scrollPills = (direction) => {
    if (pillsScrollRef.current) {
      const offset = direction === 'left' ? -220 : 220;
      pillsScrollRef.current.scrollBy({ left: offset, behavior: 'smooth' });
      setTimeout(checkPillsScroll, 320);
    }
  };

  // Load enrolled courses from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('enrolledCourses');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setEnrolledCourseIds(parsed.map((c) => c.id));
      } catch (e) {
        console.error('Error loading enrolled courses:', e);
      }
    }
  }, []);

  const handleEnrollCourse = (course) => {
    const saved = localStorage.getItem('enrolledCourses');
    let enrolled = [];
    try {
      enrolled = JSON.parse(saved || '[]');
    } catch (e) {
      console.error('Error parsing enrolledCourses:', e);
    }

    if (enrolled.some((item) => item.id === course.id)) {
      toast.success(`Resuming ${course.title}...`);
      navigate(`/roadmap/${course.id}`);
      return;
    }

    const newEnrollment = {
      id: course.id,
      title: course.title,
      instructor: course.instructor?.name || 'eSkillVeda Mentor',
      progress: 0,
      duration: course.duration,
      skills: course.skills,
      price: course.price || 0,
    };

    const updated = [...enrolled, newEnrollment];
    localStorage.setItem('enrolledCourses', JSON.stringify(updated));
    setEnrolledCourseIds(updated.map((item) => item.id));
    toast.success(`Enrolled in ${course.title}!`);
    navigate(`/roadmap/${course.id}`);
  };

  // Filtered and Sorted Courses
  const filteredCourses = useMemo(() => {
    return ottCoursesData
      .filter((course) => {
        // Search filter
        const matchesSearch =
          course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          course.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
          course.skills.some((s) => s.toLowerCase().includes(searchQuery.toLowerCase())) ||
          (course.instructor?.name &&
            course.instructor.name.toLowerCase().includes(searchQuery.toLowerCase()));

        // Category filter
        let matchesCategory = true;
        if (selectedCategory !== 'all') {
          if (selectedCategory === 'trending') matchesCategory = Boolean(course.rank);
          else if (selectedCategory === 'ai')
            matchesCategory = course.category === 'AI & Machine Learning';
          else if (selectedCategory === 'web')
            matchesCategory =
              course.category === 'Web Development' || course.category === 'Programming';
          else if (selectedCategory === 'cloud')
            matchesCategory = course.category === 'Cloud & DevOps';
          else if (selectedCategory === 'design')
            matchesCategory = course.category === 'Design';
          else if (selectedCategory === 'data')
            matchesCategory =
              course.category === 'Data Science' || course.category === 'Data & AI';
        }

        // Level filter
        let matchesLevel = true;
        if (selectedLevel !== 'all') {
          matchesLevel = course.level.toLowerCase().includes(selectedLevel.toLowerCase());
        }

        // Price filter
        let matchesPrice = true;
        if (selectedPrice === 'free') matchesPrice = course.price === 0;
        if (selectedPrice === 'paid') matchesPrice = course.price > 0;

        return matchesSearch && matchesCategory && matchesLevel && matchesPrice;
      })
      .sort((a, b) => {
        if (sortBy === 'trending') return (a.rank || 99) - (b.rank || 99);
        if (sortBy === 'rating') return b.rating - a.rating;
        if (sortBy === 'price-low') return a.price - b.price;
        if (sortBy === 'price-high') return b.price - a.price;
        return 0;
      });
  }, [searchQuery, selectedCategory, selectedLevel, selectedPrice, sortBy]);

  return (
    <div className="relative w-full min-h-dvh bg-[var(--color-bg-canvas)] text-[var(--color-text-primary)] transition-colors duration-200">
      {/* Catalog Hero Section */}
      <section className="py-12 sm:py-16 border-b border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)]">
        <div className="container-fluid max-w-4xl text-center space-y-4">
          <div className="inline-flex items-center gap-1.5">
            <Badge variant="pro" size="md">
              <Sparkles size={13} className="shrink-0" />
              <span>Curated Masterclasses & Roadmaps</span>
            </Badge>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-[var(--color-text-primary)] m-0">
            Industry-Led Tech Masterclasses
          </h1>
          <p className="text-sm sm:text-base text-[var(--color-text-muted)] max-w-2xl mx-auto leading-relaxed">
            Hands-on curriculum crafted by senior tech architects. Master Generative AI, Full-Stack Next.js, Cloud Kubernetes, System Design, and Product UI/UX.
          </p>

          {/* Search Bar */}
          <div className="relative max-w-2xl mx-auto pt-2">
            <div className="relative flex items-center w-full">
              <Search
                size={18}
                className="absolute left-4 text-[var(--color-text-muted)] pointer-events-none shrink-0"
              />
              <input
                type="text"
                placeholder="Search by topic, skill (e.g. LangChain, React 19, Docker), or mentor..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-12 py-3 rounded-full bg-[var(--color-bg-canvas)] border border-[var(--color-border-subtle)] text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] shadow-xs transition-colors focus:outline-none focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary-subtle)]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-4 p-1 rounded-full text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] transition-colors cursor-pointer"
                >
                  <X size={16} />
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Filter and Control Bar */}
      <section className="sticky top-16 z-30 py-3 bg-[var(--color-bg-canvas)]/95 backdrop-blur-md border-b border-[var(--color-border-subtle)] shadow-xs transition-colors">
        <div className="container-fluid space-y-3">
          {/* Main Filter Hub: Category Pills on Left (Smoothly Scrollable with Arrow Controls), Dropdowns on Right */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            {/* Scrollable Category Navigation Pills Track with Left & Right Arrows */}
            <div className="flex-1 min-w-0 flex items-center gap-1.5 relative">
              {canScrollLeft && (
                <button
                  type="button"
                  onClick={() => scrollPills('left')}
                  aria-label="Scroll categories left"
                  className="shrink-0 p-1.5 rounded-full bg-[var(--color-bg-surface)] border border-[var(--color-border-subtle)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-bg-elevated)] shadow-xs transition-colors cursor-pointer z-10"
                >
                  <ChevronLeft size={14} className="shrink-0" />
                </button>
              )}

              <div
                ref={pillsScrollRef}
                onScroll={checkPillsScroll}
                onWheel={(e) => {
                  if (e.deltaY !== 0 && pillsScrollRef.current) {
                    pillsScrollRef.current.scrollLeft += e.deltaY;
                  }
                }}
                className="flex items-center gap-2 overflow-x-auto scroll-smooth py-1 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden w-full"
              >
                {ottCategories.map((cat) => {
                  const IconComponent = categoryIcons[cat.id] || Layers;
                  const isActive = selectedCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setSelectedCategory(cat.id)}
                      className={cn(
                        'px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all duration-150 cursor-pointer inline-flex items-center gap-1.5 shrink-0',
                        isActive
                          ? 'bg-[var(--color-primary)] text-white shadow-xs'
                          : 'bg-[var(--color-bg-surface)] text-[var(--color-text-secondary)] border border-[var(--color-border-subtle)] hover:bg-[var(--color-bg-elevated)] hover:text-[var(--color-text-primary)]'
                      )}
                    >
                      <IconComponent size={14} className="shrink-0" />
                      <span>{cat.label}</span>
                    </button>
                  );
                })}
              </div>

              {canScrollRight && (
                <button
                  type="button"
                  onClick={() => scrollPills('right')}
                  aria-label="Scroll categories right"
                  className="shrink-0 p-1.5 rounded-full bg-[var(--color-bg-surface)] border border-[var(--color-border-subtle)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-bg-elevated)] shadow-xs transition-colors cursor-pointer z-10"
                >
                  <ChevronRight size={14} className="shrink-0" />
                </button>
              )}
            </div>

            {/* Dropdown Filters on Right using shared Select Component */}
            <div className="flex items-center gap-2.5 overflow-x-auto shrink-0">
              <Select
                leftIcon={<Filter />}
                value={selectedLevel}
                onChange={(e) => setSelectedLevel(e.target.value)}
                size="sm"
                options={[
                  { value: 'all', label: 'All Levels' },
                  { value: 'beginner', label: 'Beginner' },
                  { value: 'intermediate', label: 'Intermediate' },
                  { value: 'advanced', label: 'Advanced' }
                ]}
                aria-label="Filter by difficulty level"
              />

              <Select
                leftIcon={<Tag />}
                value={selectedPrice}
                onChange={(e) => setSelectedPrice(e.target.value)}
                size="sm"
                options={[
                  { value: 'all', label: 'All Pricing' },
                  { value: 'free', label: '100% Free' },
                  { value: 'paid', label: 'Premium Paid' }
                ]}
                aria-label="Filter by course pricing"
              />

              <Select
                leftIcon={<SlidersHorizontal />}
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                size="sm"
                options={[
                  { value: 'trending', label: 'Sort: Trending' },
                  { value: 'rating', label: 'Sort: Top Rated' },
                  { value: 'price-low', label: 'Price: Low to High' },
                  { value: 'price-high', label: 'Price: High to Low' }
                ]}
                aria-label="Sort masterclasses"
              />
            </div>
          </div>

          {/* Results Count & Reset Link Toolbar */}
          <div className="flex items-center justify-between pt-2 border-t border-[var(--color-border-subtle)]/60 text-xs text-[var(--color-text-muted)]">
            <span>
              Showing <strong className="text-[var(--color-text-primary)] font-bold">{filteredCourses.length}</strong> masterclasses
            </span>
            {(selectedCategory !== 'all' || selectedLevel !== 'all' || selectedPrice !== 'all' || searchQuery) && (
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('all');
                  setSelectedLevel('all');
                  setSelectedPrice('all');
                  setSearchQuery('');
                }}
                className="inline-flex items-center gap-1 font-semibold text-[var(--color-primary)] hover:underline cursor-pointer"
              >
                <RotateCcw size={11} className="shrink-0" />
                <span>Reset all filters</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Main Catalog Section */}
      <main className="container-fluid py-8">
        {/* Courses Catalog Grid */}
        {filteredCourses.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredCourses.map((course) => (
              <div
                key={course.id}
                onClick={() => setSelectedPreviewCourse(course)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedPreviewCourse(course);
                  }
                }}
                className={cn(
                  'rounded-[var(--radius-lg)] bg-[var(--color-bg-surface)] border border-[var(--color-border-subtle)] overflow-hidden shadow-xs flex flex-col',
                  'transition-all duration-200 hover:-translate-y-1 hover:shadow-lg hover:border-[var(--color-primary)] cursor-pointer group',
                  'focus-visible:outline-2 focus-visible:outline-[var(--color-primary)]'
                )}
              >
                {/* Thumbnail Media */}
                <div className="relative aspect-video w-full overflow-hidden bg-slate-900">
                  <img
                    src={course.thumbnail}
                    alt={course.title}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

                  {/* Top-Left Origin Badge */}
                  <span className="absolute top-2 left-2 z-10 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold bg-black/70 text-white backdrop-blur-md border border-white/15 uppercase tracking-wide shadow-xs select-none">
                    <img src="/logo.png" alt="Logo" className="w-2.5 h-2.5 object-contain" />
                    <span>{course.badge || 'Masterclass'}</span>
                  </span>

                  {/* Glassmorphed Amount / Free Badge — attached flush to top-right corner */}
                  <span
                    className={cn(
                      'absolute -top-0 -right-0 z-10 px-2.5 py-0.5 rounded-bl-lg text-[10px] font-extrabold uppercase tracking-wider backdrop-blur-md border-b border-l shadow-sm select-none',
                      course.price > 0 ? 'bg-[#fcd00f]/95 text-slate-950 border-amber-400/40' : 'bg-emerald-600/90 text-white border-emerald-400/30'
                    )}
                  >
                    {course.price > 0 ? `₹${course.price}` : 'Free'}
                  </span>

                  {/* Mentor Pill */}
                  {course.instructor && (
                    <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center gap-2 px-2 py-1 rounded-full bg-black/60 backdrop-blur-xs border border-white/10 z-10">
                      <img
                        src={course.instructor.image || '/mentors/mentor1.jpg'}
                        alt={course.instructor.name}
                        className="w-5 h-5 rounded-full object-cover shrink-0"
                        onError={(e) => {
                          e.currentTarget.src =
                            'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80';
                        }}
                      />
                      <span className="text-[11px] font-semibold text-white truncate">
                        {course.instructor.name}
                      </span>
                      <span className="text-[10px] text-slate-300 ml-auto shrink-0 truncate">
                        {course.instructor.company || 'Industry Lead'}
                      </span>
                    </div>
                  )}

                  {/* Hover Play Circle */}
                  <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center z-20 pointer-events-none">
                    <div className="w-11 h-11 rounded-full bg-white text-slate-950 flex items-center justify-center shadow-lg transform scale-90 group-hover:scale-100 transition-transform">
                      <Play size={20} className="fill-current ml-0.5" />
                    </div>
                  </div>
                </div>

                {/* Card Body Content */}
                <div className="p-4 flex flex-col gap-2.5 flex-1">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-[var(--color-primary)] truncate">
                      {course.category}
                    </span>
                    <div className="flex items-center gap-1 text-[#fcd00f] font-bold shrink-0">
                      <Star size={13} fill="#fcd00f" />
                      <span>{course.rating}</span>
                    </div>
                  </div>

                  <h3 className="font-bold text-base text-[var(--color-text-primary)] line-clamp-1 m-0">
                    {course.title}
                  </h3>
                  <p className="text-xs text-[var(--color-text-secondary)] line-clamp-2 leading-relaxed m-0">
                    {course.description}
                  </p>

                  {/* Meta Specs */}
                  <div className="flex items-center gap-3 text-xs text-[var(--color-text-muted)] font-medium pt-1">
                    <div className="flex items-center gap-1">
                      <Clock size={12} />
                      <span>{course.duration ? course.duration.split('•')[0] : '8 Weeks'}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <GraduationCap size={13} />
                      <span>{course.studentsCount || '10k+'}</span>
                    </div>
                    <span className="text-[var(--color-accent)] font-bold ml-auto">
                      {course.level}
                    </span>
                  </div>

                  {/* Skills Pills */}
                  <div className="flex flex-wrap gap-1 pt-1">
                    {(course.skills || []).slice(0, 3).map((skill, i) => (
                      <span
                        key={i}
                        className="px-2 py-0.5 rounded text-[10px] font-medium bg-[var(--color-bg-canvas)] text-[var(--color-text-secondary)] border border-[var(--color-border-subtle)]"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>

                  {/* Action Footer */}
                  <div
                    className="pt-3 border-t border-[var(--color-border-subtle)] mt-auto flex items-center justify-between gap-2"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Button
                      size="sm"
                      variant="primary"
                      onClick={() => navigate(`/roadmap/${course.id}`)}
                      className="flex-1"
                      leftIcon={<Layers size={14} />}
                    >
                      View Roadmap
                    </Button>

                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setSelectedPreviewCourse(course)}
                      title="View Full Curriculum"
                    >
                      <Info size={14} />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-12 text-center rounded-[var(--radius-xl)] bg-[var(--color-bg-surface)] border border-[var(--color-border-subtle)] max-w-md mx-auto space-y-3">
            <BookOpen size={48} className="text-[var(--color-accent)] mx-auto" />
            <h3 className="text-lg font-bold text-[var(--color-text-primary)] m-0">
              No masterclasses found
            </h3>
            <p className="text-xs text-[var(--color-text-muted)] leading-relaxed m-0">
              Try adjusting your search keywords or clearing your active filters.
            </p>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('all');
                setSelectedLevel('all');
                setSelectedPrice('all');
              }}
            >
              Clear All Filters
            </Button>
          </div>
        )}
      </main>

      {/* Course Preview Modal */}
      {selectedPreviewCourse && (
        <CoursePreviewModal
          course={selectedPreviewCourse}
          onClose={() => setSelectedPreviewCourse(null)}
          isEnrolled={enrolledCourseIds.includes(selectedPreviewCourse.id)}
          onEnroll={handleEnrollCourse}
        />
      )}
    </div>
  );
};

export default Courses;