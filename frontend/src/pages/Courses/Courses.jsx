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
  Tag,
  FlaskConical,
  Bot,
  Atom,
  CheckCircle2,
  Building2,
  Sparkle,
  ArrowRight,
  ShieldCheck,
  Award,
  Beaker,
  Dna,
  CreditCard,
  Gift
} from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ottCoursesData, ottCategories } from '../HomePage/components/OTT/ottCoursesData';
import CoursePreviewModal from '../HomePage/components/OTT/CoursePreviewModal';
import { Button, Badge, Select } from '../../components/ui';
import { cn } from '../../lib/utils';
import toast from 'react-hot-toast';

const categoryIcons = {
  all: Layers,
  'life-science': FlaskConical,
  ai: Cpu,
  robotics: Bot,
  quantum: Atom,
  web: Globe,
  cloud: Cloud,
  design: Palette,
  programming: Database,
  data: Database
};

const Courses = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const queryDomain = searchParams.get('domain') || 'all';
  const queryCategory = searchParams.get('category') || 'all';

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDomain, setSelectedDomain] = useState(queryDomain);
  const [selectedCategory, setSelectedCategory] = useState(
    queryCategory !== 'all' ? queryCategory : queryDomain !== 'all' ? queryDomain : 'all'
  );
  const [lifeScienceSubFilter, setLifeScienceSubFilter] = useState('all');
  const [selectedLevel, setSelectedLevel] = useState('all');
  const [selectedPrice, setSelectedPrice] = useState('all');
  const [sortBy, setSortBy] = useState('trending');
  const [selectedPreviewCourse, setSelectedPreviewCourse] = useState(null);
  const [enrolledCourseIds, setEnrolledCourseIds] = useState([]);

  // Synchronize state if URL search query changes
  useEffect(() => {
    const d = searchParams.get('domain');
    const c = searchParams.get('category');
    if (d) {
      setSelectedDomain(d);
      if (d === 'life-science' || d === 'ai' || d === 'robotics' || d === 'quantum') {
        setSelectedCategory(d);
      }
    } else if (c) {
      setSelectedCategory(c);
      if (c === 'life-science' || c === 'ai' || c === 'robotics' || c === 'quantum') {
        setSelectedDomain(c);
      }
    }
  }, [searchParams]);

  const handleDomainChange = (domain) => {
    setSelectedDomain(domain);
    setLifeScienceSubFilter('all');
    if (domain !== 'all') {
      setSelectedCategory(domain);
      setSearchParams({ domain });
    } else {
      setSelectedCategory('all');
      setSearchParams({});
    }
  };

  const handleCategoryChange = (catId) => {
    setSelectedCategory(catId);
    setLifeScienceSubFilter('all');
    if (catId === 'life-science' || catId === 'ai' || catId === 'robotics' || catId === 'quantum') {
      setSelectedDomain(catId);
      setSearchParams({ domain: catId });
    } else if (catId === 'all') {
      setSelectedDomain('all');
      setSearchParams({});
    } else {
      setSelectedDomain('all');
      setSearchParams({ category: catId });
    }
  };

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

  // Load enrolled courses and mentor published courses
  const [mentorPublishedCourses, setMentorPublishedCourses] = useState(() => {
    try {
      const savedMentor = JSON.parse(localStorage.getItem('publishedMentorCourses') || '[]');
      const savedEskill = JSON.parse(localStorage.getItem('eskillveda_courses') || '[]');
      const map = new Map();
      savedMentor.forEach((c) => map.set(c.id, c));
      savedEskill.forEach((c) => map.set(c.id, c));
      return Array.from(map.values());
    } catch {
      return [];
    }
  });

  useEffect(() => {
    const handleCoursesUpdated = () => {
      try {
        const savedMentor = JSON.parse(localStorage.getItem('publishedMentorCourses') || '[]');
        const savedEskill = JSON.parse(localStorage.getItem('eskillveda_courses') || '[]');
        const map = new Map();
        savedMentor.forEach((c) => map.set(c.id, c));
        savedEskill.forEach((c) => map.set(c.id, c));
        setMentorPublishedCourses(Array.from(map.values()));
      } catch (e) {
        console.error(e);
      }
    };
    window.addEventListener('courses_updated', handleCoursesUpdated);
    return () => window.removeEventListener('courses_updated', handleCoursesUpdated);
  }, []);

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

    // Redirect to checkout & payment page
    navigate(`/checkout/${course.id}`);
  };

  // Combined Catalog (Static OTT Courses + Live Mentor Courses)
  const allAvailableCourses = useMemo(() => {
    const map = new Map();
    ottCoursesData.forEach((c) => map.set(c.id, c));
    mentorPublishedCourses.forEach((c) => map.set(c.id, c));
    return Array.from(map.values());
  }, [mentorPublishedCourses]);

  // Filtered and Sorted Courses
  const filteredCourses = useMemo(() => {
    return allAvailableCourses
      .filter((course) => {
        // Search filter
        const matchesSearch =
          course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          course.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
          course.skills.some((s) => s.toLowerCase().includes(searchQuery.toLowerCase())) ||
          (course.instructor?.name &&
            course.instructor.name.toLowerCase().includes(searchQuery.toLowerCase()));

        // Domain filter (AI, Robotics, Quantum, Life Science)
        let matchesDomain = true;
        if (selectedDomain !== 'all') {
          if (selectedDomain === 'ai') {
            matchesDomain = course.domain === 'ai' || course.category === 'AI & Machine Learning' || course.category === 'Data Science';
          } else if (selectedDomain === 'robotics') {
            matchesDomain = course.domain === 'robotics' || course.category === 'Robotics';
          } else if (selectedDomain === 'quantum') {
            matchesDomain = course.domain === 'quantum' || course.category === 'Quantum';
          } else if (selectedDomain === 'life-science') {
            matchesDomain = course.domain === 'life-science' || course.category === 'Life Science';
          }
        }

        // Sub-filter for Life Science
        let matchesSubDomain = true;
        if (selectedDomain === 'life-science' || selectedCategory === 'life-science') {
          if (lifeScienceSubFilter === 'cosmetics') {
            matchesSubDomain = course.subDomain === 'cosmetics-science' || course.id.includes('cosmetics') || course.title.toLowerCase().includes('cosmetic');
          } else if (lifeScienceSubFilter === 'clinical') {
            matchesSubDomain = course.subDomain === 'clinical-trials' || course.id.includes('clinical') || course.title.toLowerCase().includes('clinical');
          }
        }

        // Category filter
        let matchesCategory = true;
        if (selectedCategory !== 'all') {
          if (selectedCategory === 'trending') matchesCategory = Boolean(course.rank);
          else if (selectedCategory === 'life-science')
            matchesCategory = course.category === 'Life Science' || course.domain === 'life-science';
          else if (selectedCategory === 'ai')
            matchesCategory = course.category === 'AI & Machine Learning' || course.domain === 'ai';
          else if (selectedCategory === 'robotics')
            matchesCategory = course.category === 'Robotics' || course.domain === 'robotics';
          else if (selectedCategory === 'quantum')
            matchesCategory = course.category === 'Quantum' || course.domain === 'quantum';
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

        return matchesSearch && matchesDomain && matchesSubDomain && matchesCategory && matchesLevel && matchesPrice;
      })
      .sort((a, b) => {
        if (sortBy === 'trending') return (a.rank || 99) - (b.rank || 99);
        if (sortBy === 'rating') return b.rating - a.rating;
        if (sortBy === 'price-low') return a.price - b.price;
        if (sortBy === 'price-high') return b.price - a.price;
        return 0;
      });
  }, [allAvailableCourses, searchQuery, selectedDomain, selectedCategory, lifeScienceSubFilter, selectedLevel, selectedPrice, sortBy]);

  return (
    <div className="relative w-full min-h-dvh bg-[var(--color-bg-canvas)] text-[var(--color-text-primary)] transition-colors duration-200">
      {/* Catalog Hero Section */}
      <section className="py-12 sm:py-16 border-b border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)]">
        <div className="container-fluid max-w-4xl text-center space-y-4">
          <div className="inline-flex items-center gap-1.5">
            <Badge variant="pro" size="md">
              <Sparkles size={13} className="shrink-0" />
              <span>Cutting-Edge Tech & Life Science Curriculums</span>
            </Badge>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-[var(--color-text-primary)] m-0">
            Industry & Science Masterclasses
          </h1>
          <p className="text-sm sm:text-base text-[var(--color-text-muted)] max-w-2xl mx-auto leading-relaxed">
            Hands-on learning crafted by senior architects and life science formulation specialists. Master AI, Robotics, Quantum Computing, Cosmetics Science, and Clinical Trials for Pharma MNCs.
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
                placeholder="Search by topic, skill (e.g. Cosmetics Formulation, Clinical Trial, LangChain, ROS 2)..."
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
          {/* Main Filter Hub: Category Pills on Left, Dropdowns on Right */}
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
                      onClick={() => handleCategoryChange(cat.id)}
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

            {/* Dropdown Filters on Right */}
            <div className="flex items-center gap-2.5 overflow-x-auto shrink-0">
              {/* Domain Select Dropdown */}
              <Select
                leftIcon={<Sparkles className="text-[var(--color-accent)]" />}
                value={selectedDomain}
                onChange={(e) => handleDomainChange(e.target.value)}
                size="sm"
                options={[
                  { value: 'all', label: 'Domain: All Fields' },
                  { value: 'ai', label: 'AI & Machine Learning' },
                  { value: 'robotics', label: 'Robotics & Automation' },
                  { value: 'quantum', label: 'Quantum Computing' },
                  { value: 'life-science', label: 'Life Science (Cosmetics & Clinical)' }
                ]}
                aria-label="Filter by learning domain"
              />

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
            {(selectedDomain !== 'all' || selectedCategory !== 'all' || lifeScienceSubFilter !== 'all' || selectedLevel !== 'all' || selectedPrice !== 'all' || searchQuery) && (
              <button
                type="button"
                onClick={() => {
                  setSelectedDomain('all');
                  setSelectedCategory('all');
                  setLifeScienceSubFilter('all');
                  setSelectedLevel('all');
                  setSelectedPrice('all');
                  setSearchQuery('');
                  setSearchParams({});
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
        {/* Life Science Showcase Spotlight Banner */}
        {(selectedDomain === 'life-science' || selectedCategory === 'life-science') && (
          <div className="mb-8 rounded-2xl bg-gradient-to-br from-emerald-950/30 via-[var(--color-bg-surface)] to-teal-950/20 border border-emerald-500/30 p-6 sm:p-8 shadow-lg relative overflow-hidden">
            {/* Ambient emerald backlight */}
            <div className="absolute top-0 right-0 w-80 h-80 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />

            <div className="relative z-10 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-bold uppercase tracking-wider">
                  <FlaskConical size={14} className="shrink-0" />
                  <span>eSkillVeda Life Science & Clinical Academy</span>
                </div>
                <span className="text-xs text-[var(--color-text-muted)] flex items-center gap-1.5">
                  <ShieldCheck size={14} className="text-emerald-500" />
                  <span>Bio-Pharma & Clean Cosmetics Industry Standards</span>
                </span>
              </div>

              <div className="max-w-3xl space-y-2">
                <h2 className="text-2xl sm:text-3xl font-black text-[var(--color-text-primary)] tracking-tight m-0">
                  Step into Next-Generation Life Science Careers
                </h2>
                <p className="text-sm text-[var(--color-text-secondary)] leading-relaxed m-0">
                  eSkillVeda expands education into Life Sciences with two dedicated industry pathways: master organic product development in <strong>Cosmetics Science</strong>, or train in <strong>Clinical Trials & Pharmacovigilance</strong> to prepare for high-impact roles in multinational pharmaceutical corporations (MNCs) and global CROs.
                </p>
              </div>

              {/* 2 Track Feature Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                {/* Track 1: Cosmetics Science */}
                <div 
                  onClick={() => setLifeScienceSubFilter(lifeScienceSubFilter === 'cosmetics' ? 'all' : 'cosmetics')}
                  className={cn(
                    "p-5 rounded-xl border transition-all duration-200 cursor-pointer space-y-3",
                    lifeScienceSubFilter === 'cosmetics'
                      ? "bg-emerald-500/15 border-emerald-500 ring-2 ring-emerald-500/30"
                      : "bg-[var(--color-bg-surface)]/80 border-[var(--color-border-subtle)] hover:border-emerald-500/50 hover:bg-[var(--color-bg-elevated)]"
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span className="p-2 rounded-lg bg-emerald-500/20 text-emerald-400 font-bold text-xs inline-flex items-center gap-1.5">
                      <Sparkles size={14} />
                      Track 1: Cosmetics Science
                    </span>
                    <span className="text-[11px] font-semibold text-emerald-400">
                      {lifeScienceSubFilter === 'cosmetics' ? 'Active Filter' : 'Filter Track'}
                    </span>
                  </div>
                  <h3 className="font-bold text-base text-[var(--color-text-primary)] m-0">
                    Organic Beauty Formulation & Development
                  </h3>
                  <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed m-0">
                    Learn to develop and build beauty products with organic techniques. Master emulsion chemistry, botanical extraction, skincare & haircare formulations, natural preservation, and FDA / CDSCO compliance.
                  </p>
                  <div className="flex flex-wrap gap-1.5 pt-1 text-[10px] text-[var(--color-text-muted)] font-medium">
                    <span className="px-2 py-0.5 rounded bg-[var(--color-bg-canvas)] border border-[var(--color-border-subtle)]">Organic Chemistry</span>
                    <span className="px-2 py-0.5 rounded bg-[var(--color-bg-canvas)] border border-[var(--color-border-subtle)]">Skincare & Haircare</span>
                    <span className="px-2 py-0.5 rounded bg-[var(--color-bg-canvas)] border border-[var(--color-border-subtle)]">Preservation Testing</span>
                  </div>
                </div>

                {/* Track 2: Clinical Domain */}
                <div 
                  onClick={() => setLifeScienceSubFilter(lifeScienceSubFilter === 'clinical' ? 'all' : 'clinical')}
                  className={cn(
                    "p-5 rounded-xl border transition-all duration-200 cursor-pointer space-y-3",
                    lifeScienceSubFilter === 'clinical'
                      ? "bg-sky-500/15 border-sky-500 ring-2 ring-sky-500/30"
                      : "bg-[var(--color-bg-surface)]/80 border-[var(--color-border-subtle)] hover:border-sky-500/50 hover:bg-[var(--color-bg-elevated)]"
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span className="p-2 rounded-lg bg-sky-500/20 text-sky-400 font-bold text-xs inline-flex items-center gap-1.5">
                      <Building2 size={14} />
                      Track 2: Clinical Research & Trials
                    </span>
                    <span className="text-[11px] font-semibold text-sky-400">
                      {lifeScienceSubFilter === 'clinical' ? 'Active Filter' : 'Filter Track'}
                    </span>
                  </div>
                  <h3 className="font-bold text-base text-[var(--color-text-primary)] m-0">
                    Clinical Trial Phases & Pharma MNC Placement
                  </h3>
                  <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed m-0">
                    Train in clinical research domains: Clinical Trial Phases (Phase I - IV), ICH-GCP ethical protocols, Clinical Data Management (CDM), and Pharmacovigilance to prepare for pharma companies, MNCs, and CROs.
                  </p>
                  <div className="flex flex-wrap gap-1.5 pt-1 text-[10px] text-[var(--color-text-muted)] font-medium">
                    <span className="px-2 py-0.5 rounded bg-[var(--color-bg-canvas)] border border-[var(--color-border-subtle)]">Trial Phases (I-IV)</span>
                    <span className="px-2 py-0.5 rounded bg-[var(--color-bg-canvas)] border border-[var(--color-border-subtle)]">ICH-GCP Guidelines</span>
                    <span className="px-2 py-0.5 rounded bg-[var(--color-bg-canvas)] border border-[var(--color-border-subtle)]">Pharmacovigilance</span>
                  </div>
                </div>
              </div>

              {/* Sub-Filter Quick Selector */}
              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[var(--color-border-subtle)]/60 text-xs">
                <span className="text-[var(--color-text-muted)] font-medium">Quick Filter:</span>
                <button
                  type="button"
                  onClick={() => setLifeScienceSubFilter('all')}
                  className={cn(
                    "px-3 py-1 rounded-full text-xs font-semibold cursor-pointer transition-colors",
                    lifeScienceSubFilter === 'all'
                      ? "bg-emerald-600 text-white"
                      : "bg-[var(--color-bg-canvas)] text-[var(--color-text-secondary)] border border-[var(--color-border-subtle)] hover:text-[var(--color-text-primary)]"
                  )}
                >
                  All Life Science ({ottCoursesData.filter(c => c.category === 'Life Science').length})
                </button>
                <button
                  type="button"
                  onClick={() => setLifeScienceSubFilter('cosmetics')}
                  className={cn(
                    "px-3 py-1 rounded-full text-xs font-semibold cursor-pointer transition-colors",
                    lifeScienceSubFilter === 'cosmetics'
                      ? "bg-emerald-600 text-white"
                      : "bg-[var(--color-bg-canvas)] text-[var(--color-text-secondary)] border border-[var(--color-border-subtle)] hover:text-[var(--color-text-primary)]"
                  )}
                >
                  Cosmetics Science Only (1)
                </button>
                <button
                  type="button"
                  onClick={() => setLifeScienceSubFilter('clinical')}
                  className={cn(
                    "px-3 py-1 rounded-full text-xs font-semibold cursor-pointer transition-colors",
                    lifeScienceSubFilter === 'clinical'
                      ? "bg-emerald-600 text-white"
                      : "bg-[var(--color-bg-canvas)] text-[var(--color-text-secondary)] border border-[var(--color-border-subtle)] hover:text-[var(--color-text-primary)]"
                  )}
                >
                  Clinical Trials & Pharma Only (1)
                </button>
              </div>
            </div>
          </div>
        )}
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
                    <span className={cn(
                      'font-semibold truncate',
                      course.category === 'Life Science' ? 'text-emerald-500 dark:text-emerald-400' :
                      course.category === 'Robotics' ? 'text-amber-500 dark:text-amber-400' :
                      course.category === 'Quantum' ? 'text-purple-500 dark:text-purple-400' : 'text-[var(--color-primary)]'
                    )}>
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

                  {/* Price & Action Footer */}
                  <div
                    className="pt-3 border-t border-[var(--color-border-subtle)] mt-auto flex flex-col gap-2.5"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-baseline gap-2">
                        <span className="text-base font-extrabold text-[var(--color-text-primary)]">
                          {course.price > 0 ? `₹${course.price}` : 'Free Access'}
                        </span>
                        {course.price > 0 && (
                          <span className="text-xs text-[var(--color-text-muted)] line-through">
                            ₹{Math.round(course.price * 1.8)}
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                        {course.price > 0 ? 'Certified' : '100% Free'}
                      </span>
                    </div>

                    <div className="flex flex-col gap-2">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => navigate(`/checkout/${course.id}?plan=paid`)}
                          className="flex-1 py-2 px-2.5 rounded-lg bg-[#0c53a0] hover:bg-[#083b72] text-white font-extrabold text-[11px] shadow-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                          title="Proceed to Secure Payment Page"
                        >
                          <CreditCard size={13} />
                          <span>Buy Course ({course.price > 0 ? `₹${course.price}` : '₹0'})</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => navigate(`/checkout/${course.id}?plan=free`)}
                          className="py-2 px-2.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 font-extrabold text-[11px] flex items-center justify-center gap-1 transition-all cursor-pointer"
                          title="Claim Free Access & Generate Official Invoice"
                        >
                          <Gift size={13} />
                          <span>Buy for Free (₹0)</span>
                        </button>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => navigate(`/roadmap/${course.id}`)}
                          className="flex-1 py-1.5 px-3 rounded-lg border border-[var(--color-border-subtle)] bg-[var(--color-bg-canvas)] hover:bg-[var(--color-bg-surface)] text-[var(--color-text-primary)] font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                          title="View Interactive Roadmap & AI Studio"
                        >
                          <Layers size={13} />
                          <span>Roadmap & AI Studio</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setSelectedPreviewCourse(course)}
                          className="p-1.5 rounded-lg border border-[var(--color-border-subtle)] bg-[var(--color-bg-canvas)] hover:bg-[var(--color-bg-surface)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-all cursor-pointer"
                          title="View Full Curriculum"
                        >
                          <Info size={14} />
                        </button>
                      </div>
                    </div>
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