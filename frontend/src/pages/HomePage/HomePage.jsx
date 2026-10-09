import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import OTTHeroBillboard from './components/OTT/OTTHeroBillboard';
import GenreFilterNav from './components/OTT/GenreFilterNav';
import OTTCourseRow from './components/OTT/OTTCourseRow';
import CoursePreviewModal from './components/OTT/CoursePreviewModal';
import MentorProfileSlider from './components/Mentors/MentorProfileSlider';
import AIToolsSlider from './components/AIToolsSlider';
import FeaturedJobsSection from './components/FeaturedJobsSection';
import CombinedSections from './components/CombinedSections';
import AICourseVideoSlider from './components/AICourseVideoSlider';
import { ottCoursesData } from './components/OTT/ottCoursesData';
import toast from 'react-hot-toast';

const HomePage = () => {
  const navigate = useNavigate();
  const [activeCategory, setActiveCategory] = useState('all');
  const [selectedPreviewCourse, setSelectedPreviewCourse] = useState(null);
  const [enrolledCourseIds, setEnrolledCourseIds] = useState([]);

  // Load enrolled courses from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('enrolledCourses');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setEnrolledCourseIds(parsed.map((c) => c.id));
      } catch (e) {
        console.error('Error reading enrolled courses:', e);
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

  // Filter courses by category
  const trendingCourses = ottCoursesData.filter((c) => c.rank && c.rank <= 5);
  const lifeScienceCourses = ottCoursesData.filter((c) => c.category === 'Life Science');
  const aiCourses = ottCoursesData.filter((c) => c.category === 'AI & Machine Learning');
  const roboticsCourses = ottCoursesData.filter((c) => c.category === 'Robotics');
  const quantumCourses = ottCoursesData.filter((c) => c.category === 'Quantum');
  const webCourses = ottCoursesData.filter((c) => c.category === 'Web Development' || c.category === 'Programming');
  const designCourses = ottCoursesData.filter((c) => c.category === 'Design');
  const cloudCourses = ottCoursesData.filter((c) => c.category === 'Cloud & DevOps');
  
  // Combined single-course specialized domains for clean OTT slider
  const specializedInnovations = [
    ...lifeScienceCourses,
    ...roboticsCourses,
    ...quantumCourses,
    ...designCourses,
  ];

  return (
    <div className="relative w-full overflow-x-clip bg-[var(--color-bg-canvas)] text-[var(--color-text-primary)] transition-colors duration-200">
      {/* Subtle ambient background glows */}
      <div className="absolute top-10 -left-20 w-96 h-96 rounded-full bg-[var(--color-primary)]/10 blur-3xl pointer-events-none" />
      <div className="absolute top-1/3 -right-20 w-96 h-96 rounded-full bg-[var(--color-accent)]/10 blur-3xl pointer-events-none" />

      {/* 1. OTT Hero Spotlight Billboard */}
      <OTTHeroBillboard 
        onSelectPreview={(course) => setSelectedPreviewCourse(course)}
        onEnroll={handleEnrollCourse}
        enrolledCourseIds={enrolledCourseIds}
      />

      {/* 2. Category / Genre Filter Navigation */}
      <GenreFilterNav 
        activeCategory={activeCategory} 
        onSelectCategory={setActiveCategory} 
      />

      {/* Main Content Sections */}
      <div className="relative z-10 py-4 space-y-2">
        {/* Top Spotlight: Book 1:1 with Mentor */}
        <MentorProfileSlider />

        {/* AI Courses YouTube Video Slider */}
        <AICourseVideoSlider />

        {/* 3. Top Masterclasses with Mentor Profiles in Thumbnail */}
        {(activeCategory === 'all' || activeCategory === 'trending') && (
          <OTTCourseRow
            title="Top 10 Trending Masterclasses"
            subtitle="Most Watched & Enrolled in India"
            courses={trendingCourses}
            showRank={true}
            enrolledCourseIds={enrolledCourseIds}
            onSelectPreview={(course) => setSelectedPreviewCourse(course)}
            onEnroll={handleEnrollCourse}
          />
        )}

        {/* 4. AI-Powered Tools Slider */}
        <AIToolsSlider />

        {/* 5. Featured Jobs & Hiring Opportunities */}
        <FeaturedJobsSection />

        {/* Multi-course Primary Rows */}
        {(activeCategory === 'all' || activeCategory === 'ai') && (
          <OTTCourseRow
            title="AI, LLMs & Machine Learning Originals"
            subtitle="Next-Gen Intelligent Systems"
            courses={aiCourses}
            enrolledCourseIds={enrolledCourseIds}
            onSelectPreview={(course) => setSelectedPreviewCourse(course)}
            onEnroll={handleEnrollCourse}
          />
        )}

        {(activeCategory === 'all' || activeCategory === 'web') && (
          <OTTCourseRow
            title="Full-Stack Web Engineering & Microservices"
            subtitle="Modern React 19, Next.js & Node.js"
            courses={webCourses}
            enrolledCourseIds={enrolledCourseIds}
            onSelectPreview={(course) => setSelectedPreviewCourse(course)}
            onEnroll={handleEnrollCourse}
          />
        )}

        {(activeCategory === 'all' || activeCategory === 'cloud') && (
          <OTTCourseRow
            title="Cloud Architecture, DevOps & Distributed Systems"
            subtitle="Docker, Kubernetes, AWS & System Design"
            courses={cloudCourses}
            enrolledCourseIds={enrolledCourseIds}
            onSelectPreview={(course) => setSelectedPreviewCourse(course)}
            onEnroll={handleEnrollCourse}
          />
        )}

        {/* Combined Emerging Technologies & Specialized Sciences Slider (Eliminates single-course rows) */}
        {activeCategory === 'all' && (
          <OTTCourseRow
            title="Specialized Innovations & Emerging Tech Tracks"
            subtitle="Cosmetics Formulation, Autonomous Robotics, Quantum Algorithms & UX Architecture"
            courses={specializedInnovations}
            enrolledCourseIds={enrolledCourseIds}
            onSelectPreview={(course) => setSelectedPreviewCourse(course)}
            onEnroll={handleEnrollCourse}
          />
        )}

        {/* Filtered Single Category Views (When specifically clicked in filter bar) */}
        {activeCategory === 'life-science' && (
          <OTTCourseRow
            title="Life Science & Clinical Domains"
            subtitle="Cosmetics Science Formulation & Clinical Trial Phases for Pharma MNCs"
            courses={lifeScienceCourses}
            enrolledCourseIds={enrolledCourseIds}
            onSelectPreview={(course) => setSelectedPreviewCourse(course)}
            onEnroll={handleEnrollCourse}
          />
        )}

        {activeCategory === 'robotics' && (
          <OTTCourseRow
            title="Autonomous Robotics & Embedded AI"
            subtitle="ROS 2, SLAM & Sensor-Driven Robotics Systems"
            courses={roboticsCourses}
            enrolledCourseIds={enrolledCourseIds}
            onSelectPreview={(course) => setSelectedPreviewCourse(course)}
            onEnroll={handleEnrollCourse}
          />
        )}

        {activeCategory === 'quantum' && (
          <OTTCourseRow
            title="Quantum Computing & Next-Gen Algorithms"
            subtitle="Qiskit, Superposition & Quantum Cryptography"
            courses={quantumCourses}
            enrolledCourseIds={enrolledCourseIds}
            onSelectPreview={(course) => setSelectedPreviewCourse(course)}
            onEnroll={handleEnrollCourse}
          />
        )}

        {activeCategory === 'design' && (
          <OTTCourseRow
            title="UI/UX & Product Design Masterclasses"
            subtitle="Figma, Design Systems & User Research"
            courses={designCourses}
            enrolledCourseIds={enrolledCourseIds}
            onSelectPreview={(course) => setSelectedPreviewCourse(course)}
            onEnroll={handleEnrollCourse}
          />
        )}

        {/* Ecosystem & Community Showcase */}
        <CombinedSections />
      </div>

      {/* 8. Course Preview Modal */}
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

export default HomePage;