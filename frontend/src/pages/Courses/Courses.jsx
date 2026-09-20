import React, { useState, useMemo, useEffect } from "react";
import { 
  BookOpen, 
  Search, 
  Sparkles, 
  Star, 
  Clock, 
  Check, 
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
  Database 
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ottCoursesData, ottCategories } from "../HomePage/components/OTT/ottCoursesData";
import CoursePreviewModal from "../HomePage/components/OTT/CoursePreviewModal";
import "./Courses.css";
import toast from "react-hot-toast";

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
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedLevel, setSelectedLevel] = useState("all");
  const [selectedPrice, setSelectedPrice] = useState("all");
  const [sortBy, setSortBy] = useState("trending");
  const [selectedPreviewCourse, setSelectedPreviewCourse] = useState(null);
  const [enrolledCourseIds, setEnrolledCourseIds] = useState([]);

  // Load enrolled courses from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("enrolledCourses");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setEnrolledCourseIds(parsed.map((c) => c.id));
      } catch (e) {
        console.error("Error loading enrolled courses:", e);
      }
    }
  }, []);

  const handleEnrollCourse = (course) => {
    const saved = localStorage.getItem("enrolledCourses");
    let enrolled = [];
    try {
      enrolled = JSON.parse(saved || "[]");
    } catch (e) {
      console.error("Error parsing enrolledCourses:", e);
    }

    if (enrolled.some((item) => item.id === course.id)) {
      toast.success(`Resuming ${course.title}...`);
      navigate(`/roadmap/${course.id}`);
      return;
    }

    const newEnrollment = {
      id: course.id,
      title: course.title,
      instructor: course.instructor?.name || "eSkillVeda Mentor",
      progress: 0,
      duration: course.duration,
      skills: course.skills,
      price: course.price || 0,
    };

    const updated = [...enrolled, newEnrollment];
    localStorage.setItem("enrolledCourses", JSON.stringify(updated));
    setEnrolledCourseIds(updated.map((item) => item.id));
    toast.success(`Enrolled in ${course.title}!`);
    navigate(`/roadmap/${course.id}`);
  };

  // Filtered and Sorted Courses
  const filteredCourses = useMemo(() => {
    return ottCoursesData.filter((course) => {
      // Search filter
      const matchesSearch =
        course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        course.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        course.skills.some((s) => s.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (course.instructor?.name && course.instructor.name.toLowerCase().includes(searchQuery.toLowerCase()));

      // Category filter
      let matchesCategory = true;
      if (selectedCategory !== "all") {
        if (selectedCategory === "trending") matchesCategory = Boolean(course.rank);
        else if (selectedCategory === "ai") matchesCategory = course.category === "AI & Machine Learning";
        else if (selectedCategory === "web") matchesCategory = course.category === "Web Development" || course.category === "Programming";
        else if (selectedCategory === "cloud") matchesCategory = course.category === "Cloud & DevOps";
        else if (selectedCategory === "design") matchesCategory = course.category === "Design";
        else if (selectedCategory === "data") matchesCategory = course.category === "Data Science" || course.category === "Data & AI";
      }

      // Level filter
      let matchesLevel = true;
      if (selectedLevel !== "all") {
        matchesLevel = course.level.toLowerCase().includes(selectedLevel.toLowerCase());
      }

      // Price filter
      let matchesPrice = true;
      if (selectedPrice === "free") matchesPrice = course.price === 0;
      if (selectedPrice === "paid") matchesPrice = course.price > 0;

      return matchesSearch && matchesCategory && matchesLevel && matchesPrice;
    }).sort((a, b) => {
      if (sortBy === "trending") return (a.rank || 99) - (b.rank || 99);
      if (sortBy === "rating") return b.rating - a.rating;
      if (sortBy === "price-low") return a.price - b.price;
      if (sortBy === "price-high") return b.price - a.price;
      return 0;
    });
  }, [searchQuery, selectedCategory, selectedLevel, selectedPrice, sortBy]);

  return (
    <div className="courses-page-container">
      {/* Ambient background glows */}
      <div className="courses-ambient-glow glow-1"></div>
      <div className="courses-ambient-glow glow-2"></div>

      {/* Catalog Hero Section */}
      <section className="courses-hero-section">
        <div className="courses-hero-content">
          <div className="courses-hero-pill">
            <Sparkles size={14} className="text-amber-400" />
            <span>Curated Masterclasses & Roadmaps</span>
          </div>

          <h1 className="courses-hero-title">
            Industry-Led Tech Masterclasses
          </h1>
          <p className="courses-hero-subtitle">
            Hands-on curriculum crafted by senior tech architects. Master Generative AI, Full-Stack Next.js, Cloud Kubernetes, System Design, and Product UI/UX.
          </p>

          {/* Search Bar */}
          <div className="courses-search-wrapper">
            <Search size={20} className="courses-search-icon" />
            <input
              type="text"
              placeholder="Search by topic, skill (e.g. LangChain, React 19, Docker), or mentor..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="courses-search-input"
            />
            {searchQuery && (
              <button 
                className="courses-search-clear"
                onClick={() => setSearchQuery("")}
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Filter and Control Bar */}
      <section className="courses-filter-bar">
        {/* Category Pills */}
        <div className="courses-category-pills">
          {ottCategories.map((cat) => {
            const IconComponent = categoryIcons[cat.id] || Layers;
            return (
              <button
                key={cat.id}
                type="button"
                className={`courses-cat-btn ${selectedCategory === cat.id ? "active" : ""}`}
                onClick={() => setSelectedCategory(cat.id)}
              >
                <IconComponent size={15} />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>

        {/* Secondary Filter Controls */}
        <div className="courses-secondary-controls">
          <div className="courses-select-wrapper">
            <Filter size={14} />
            <select
              value={selectedLevel}
              onChange={(e) => setSelectedLevel(e.target.value)}
              className="courses-select"
            >
              <option value="all">All Levels</option>
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </div>

          <div className="courses-select-wrapper">
            <select
              value={selectedPrice}
              onChange={(e) => setSelectedPrice(e.target.value)}
              className="courses-select"
            >
              <option value="all">All Pricing</option>
              <option value="free">100% Free</option>
              <option value="paid">Premium Paid</option>
            </select>
          </div>

          <div className="courses-select-wrapper">
            <SlidersHorizontal size={14} />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="courses-select"
            >
              <option value="trending">Sort: Trending</option>
              <option value="rating">Sort: Top Rated</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
            </select>
          </div>
        </div>
      </section>

      {/* Courses Catalog Grid */}
      <main className="courses-grid-section">
        <div className="courses-results-meta">
          <span>Showing <strong>{filteredCourses.length}</strong> masterclasses</span>
          {selectedCategory !== "all" && (
            <button 
              className="courses-reset-filter-btn"
              onClick={() => {
                setSelectedCategory("all");
                setSelectedLevel("all");
                setSelectedPrice("all");
                setSearchQuery("");
              }}
            >
              Reset all filters
            </button>
          )}
        </div>

        {filteredCourses.length > 0 ? (
          <div className="courses-catalog-grid">
            {filteredCourses.map((course) => {
              const isEnrolled = enrolledCourseIds.includes(course.id);
              return (
                <div
                  key={course.id}
                  className="course-card-premium"
                  onClick={() => setSelectedPreviewCourse(course)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelectedPreviewCourse(course);
                    }
                  }}
                >
                  {/* Thumbnail Media */}
                  <div className="course-card-media-wrap">
                    <img
                      src={course.thumbnail}
                      alt={course.title}
                      className="course-card-thumbnail"
                      loading="lazy"
                    />
                    <div className="course-card-overlay"></div>

                    {/* Top Badges */}
                    <div className="course-card-top-badges">
                      <span className="course-badge-brand">
                        <img src="/logo.png" alt="eSkillVeda" style={{ width: "12px", height: "12px" }} />
                        {course.badge || "Masterclass"}
                      </span>

                      <span className={`course-badge-price ${course.price > 0 ? "paid" : "free"}`}>
                        {course.price > 0 ? `₹${course.price}` : "Free"}
                      </span>
                    </div>

                    {/* Mentor Profile Badge inside Thumbnail */}
                    {course.instructor && (
                      <div className="course-thumbnail-mentor-pill">
                        <img
                          src={course.instructor.image || "/mentors/mentor1.jpg"}
                          alt={course.instructor.name}
                          className="course-thumbnail-mentor-avatar"
                          onError={(e) => {
                            e.target.src = "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80";
                          }}
                        />
                        <div className="course-thumbnail-mentor-meta">
                          <span className="course-thumbnail-mentor-name">{course.instructor.name}</span>
                          <span className="course-thumbnail-mentor-company">{course.instructor.company || "Industry Lead"}</span>
                        </div>
                      </div>
                    )}

                    {/* Play Hover Circle */}
                    <div className="course-card-play-hover">
                      <div className="course-card-play-btn">
                        <Play size={22} fill="#080b12" />
                      </div>
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="course-card-body-content">
                    <div className="course-card-category-row">
                      <span className="course-card-cat-label">{course.category}</span>
                      <div className="course-card-rating">
                        <Star size={13} fill="#fbbf24" color="#fbbf24" />
                        <span><strong>{course.rating}</strong> ({course.reviewsCount || "1.2k"})</span>
                      </div>
                    </div>

                    <h3 className="course-card-title">{course.title}</h3>
                    <p className="course-card-desc">{course.description}</p>

                    {/* Meta Specs */}
                    <div className="course-card-specs">
                      <div className="course-spec-item">
                        <Clock size={13} />
                        <span>{course.duration ? course.duration.split("•")[0] : "8 Weeks"}</span>
                      </div>
                      <div className="course-spec-item">
                        <GraduationCap size={13} />
                        <span>{course.studentsCount || "10k+"} enrolled</span>
                      </div>
                      <span className="course-spec-level">{course.level}</span>
                    </div>

                    {/* Skills Pills */}
                    <div className="course-card-skills-row">
                      {(course.skills || []).slice(0, 3).map((skill, i) => (
                        <span key={i} className="course-skill-tag">
                          {skill}
                        </span>
                      ))}
                      {course.skills && course.skills.length > 3 && (
                        <span className="course-skill-tag more">+{course.skills.length - 3}</span>
                      )}
                    </div>

                    {/* Action Footer */}
                    <div className="course-card-action-footer" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        className="course-action-btn primary"
                        onClick={() => handleEnrollCourse(course)}
                      >
                        {isEnrolled ? (
                          <>
                            <Check size={14} /> Resume Course
                          </>
                        ) : course.price > 0 ? (
                          `Enroll for ₹${course.price}`
                        ) : (
                          "Start Free Now"
                        )}
                      </button>

                      <button
                        type="button"
                        className="course-action-btn secondary"
                        onClick={() => setSelectedPreviewCourse(course)}
                        title="View Full Curriculum"
                      >
                        <Info size={14} /> Syllabus
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="courses-empty-state">
            <BookOpen size={48} color="#fbb03b" />
            <h3>No masterclasses found</h3>
            <p>Try adjusting your search keywords or clearing filters.</p>
            <button
              className="courses-cat-btn active"
              style={{ marginTop: "1rem" }}
              onClick={() => {
                setSearchQuery("");
                setSelectedCategory("all");
                setSelectedLevel("all");
                setSelectedPrice("all");
              }}
            >
              Clear All Filters
            </button>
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