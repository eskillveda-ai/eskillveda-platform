import React, { useState, useMemo, useEffect } from "react";
import { BookOpen, Cpu, Database, Search } from "lucide-react";
import { useNavigate } from "react-router-dom";
// eslint-disable-next-line no-unused-vars
import { motion } from "framer-motion";
import "./Courses.css";

// --- DATA ---
const coursesData = [
  {
    id: "rag-for-beginners",
    title: "RAG for Beginners",
    skills: ["Vector Databases", "Embeddings", "Python", "LLMs", "Data Chunking"],
    category: "Data & AI",
    status: "Active",
    duration: "8 weeks",
    level: "Beginner",
    price: 0,
    instructor: "Aarav Patel",
  },
  {
    id: "react-development",
    title: "React Development",
    skills: ["React", "Hooks", "State Management", "Routing"],
    category: "Web Development",
    status: "Active",
    duration: "10 weeks",
    level: "Intermediate",
    price: 1499,
    instructor: "Priya Malhotra",
  },
  {
    id: "javascript-mastery",
    title: "JavaScript Mastery",
    skills: ["ES6+", "Asynchronous", "DOM", "Performance"],
    category: "Programming",
    status: "Active",
    duration: "12 weeks",
    level: "Advanced",
    price: 1299,
    instructor: "Karan Singh",
  },
  {
    id: "ui-ux-design-basics",
    title: "UI/UX Design Basics",
    skills: ["Figma", "Wireframing", "User Research", "Prototyping"],
    category: "Design",
    status: "Active",
    duration: "6 weeks",
    level: "Beginner",
    price: 0,
    instructor: "Nisha Rao",
  },
];

// --- HELPER FUNCTION ---
function getCourseIcon(category) {
  switch (category) {
    case "Artificial Intelligence":
      return Cpu;
    case "Data & AI":
      return Database;
    default:
      return BookOpen;
  }
}

// --- COURSE CARD COMPONENT ---
const CourseCard = ({ course, isEnrolled, onEnroll, onViewRoadmap }) => {
  const Icon = getCourseIcon(course.category);
  const isComingSoon = course.status === "Coming Soon";

  return (
    <motion.div
      className="course-card"
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
      aria-label={`Course: ${course.title}`}
    >
      <div className="course-card-content">
        <div className="course-card-header">
          <div className="course-card-icon">
            <Icon size={24} aria-hidden="true" />
          </div>
          <div>
            <h3 className="course-card-title">{course.title}</h3>
            <p className="course-card-details">
              {course.duration} • {course.level}
            </p>
          </div>
        </div>

        <div className="course-card-meta">
          <span className={`course-status-badge ${course.status === "Coming Soon" ? "coming-soon" : "active"}`}>
            {course.status}
          </span>
          <span className={`price-badge ${course.price > 0 ? "paid" : "free"}`}>
            {course.price > 0 ? `Paid • ₹${course.price}` : "Free"}
          </span>
        </div>

        <div className="course-card-info">
          <div className="course-skills">
            {course.skills.map((skill, index) => (
              <span key={`${course.id}-skill-${index}`} className="course-skill-pill">
                {skill}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="course-card-actions">
        <button
          className="course-secondary-btn"
          onClick={(e) => {
            e.stopPropagation();
            onViewRoadmap(course);
          }}
          type="button"
        >
          View Syllabus
        </button>

        <button
          className={`course-enroll-btn ${isComingSoon ? "disabled" : ""}`}
          disabled={isComingSoon}
          onClick={(e) => {
            e.stopPropagation();
            if (!isComingSoon) onEnroll(course);
          }}
          aria-disabled={isComingSoon}
          type="button"
        >
          {isComingSoon
            ? "Coming Soon"
            : isEnrolled
            ? "Continue Learning"
            : course.price > 0
            ? `Pay ₹${course.price}`
            : "Enroll Now"}
        </button>
      </div>
    </motion.div>
  );
};

// --- MAIN COURSES COMPONENT ---
const Courses = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const [courses] = useState(() => {
    const saved = localStorage.getItem('eskillveda_courses');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        const combined = [...coursesData];
        parsed.forEach(c => {
          if (!combined.some(sc => sc.id === c.id)) {
            combined.push(c);
          }
        });
        return combined;
      } catch (e) {
        console.error("Error loading courses:", e);
      }
    }
    return coursesData;
  });
  const [enrolledCourseIds, setEnrolledCourseIds] = useState([]);
  const [notification, setNotification] = useState(null);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState("credit_card");
  const [paymentInfo, setPaymentInfo] = useState({
    cardName: "",
    cardNumber: "",
    expiry: "",
    cvv: "",
    upiId: "",
  });
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [paymentError, setPaymentError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const saved = localStorage.getItem('enrolledCourses');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setEnrolledCourseIds(parsed.map((course) => course.id));
      } catch (e) {
        console.error('Error reading enrolled courses:', e);
      }
    }
  }, []);

  useEffect(() => {
    if (!notification) return;
    const timer = setTimeout(() => setNotification(null), 2800);
    return () => clearTimeout(timer);
  }, [notification]);

  const filteredCourses = useMemo(() => {
    const normalized = searchTerm.trim().toLowerCase();
    return courses
      .filter((course) => {
        if (activeFilter === "Paid") return course.price > 0;
        if (activeFilter === "Free") return !course.price;
        return true;
      })
      .filter((course) => {
        if (!normalized) return true;
        return (
          course.title.toLowerCase().includes(normalized) ||
          course.category.toLowerCase().includes(normalized) ||
          course.skills.some((skill) => skill.toLowerCase().includes(normalized))
        );
      });
  }, [searchTerm, courses, activeFilter]);

  const enrollCourse = (course) => {
    const saved = localStorage.getItem('enrolledCourses');
    let enrolled = [];
    try {
      enrolled = JSON.parse(saved || '[]');
    } catch (e) {
      console.error('Error parsing enrolledCourses:', e);
    }

    if (enrolled.some((item) => item.id === course.id)) {
      setNotification(`Already enrolled in ${course.title}.`);
      navigate(`/roadmap/${course.id}`);
      return;
    }

    const newEnrollment = {
      id: course.id,
      title: course.title,
      instructor: course.instructor || 'eSkillVeda Mentor',
      progress: 0,
      duration: course.duration,
      skills: course.skills,
      price: course.price || 0,
    };

    const updated = [...enrolled, newEnrollment];
    localStorage.setItem('enrolledCourses', JSON.stringify(updated));
    setEnrolledCourseIds(updated.map((item) => item.id));
    setNotification(`You are now enrolled in ${course.title}.`);
    navigate(`/roadmap/${course.id}`);
  };

  const openPaymentModal = (course) => {
    setSelectedCourse(course);
    setPaymentModalOpen(true);
    setPaymentMethod('credit_card');
    setPaymentInfo({ cardName: '', cardNumber: '', expiry: '', cvv: '', upiId: '' });
    setPaymentError(null);
  };

  const closePaymentModal = () => {
    setPaymentModalOpen(false);
    setSelectedCourse(null);
    setPaymentError(null);
  };

  const validatePayment = () => {
    if (!selectedCourse) return false;
    if (paymentMethod === 'upi') {
      return paymentInfo.upiId.trim().length > 0;
    }

    return (
      paymentInfo.cardName.trim().length > 0 &&
      paymentInfo.cardNumber.replace(/\s+/g, '').length >= 12 &&
      paymentInfo.expiry.trim().length > 0 &&
      paymentInfo.cvv.replace(/\s+/g, '').length >= 3
    );
  };

  const processPayment = () => {
    if (!selectedCourse) return;
    if (!validatePayment()) {
      setPaymentError('Please fill in all required payment details.');
      return;
    }

    setPaymentError(null);
    setIsProcessingPayment(true);

    window.setTimeout(() => {
      const payments = JSON.parse(localStorage.getItem('coursePayments') || '[]');
      payments.push({
        courseId: selectedCourse.id,
        title: selectedCourse.title,
        method:
          paymentMethod === 'upi'
            ? 'UPI'
            : paymentMethod === 'debit_card'
            ? 'Debit Card'
            : 'Credit Card',
        amount: selectedCourse.price,
        date: new Date().toISOString(),
      });
      localStorage.setItem('coursePayments', JSON.stringify(payments));
      enrollCourse(selectedCourse);
      setIsProcessingPayment(false);
      closePaymentModal();
    }, 900);
  };

  const handleCourseAction = (course) => {
    if (enrolledCourseIds.includes(course.id)) {
      navigate(`/roadmap/${course.id}`);
      return;
    }

    if (course.price > 0) {
      openPaymentModal(course);
      return;
    }

    enrollCourse(course);
  };

  return (
    <>
      {paymentModalOpen && selectedCourse && (
        <div className="payment-modal-overlay" role="dialog" aria-modal="true">
          <div className="payment-modal">
            <div className="payment-modal-header">
              <div>
                <p className="payment-modal-label">Secure Payment</p>
                <h2>Complete payment for {selectedCourse.title}</h2>
              </div>
              <button className="payment-modal-close" onClick={closePaymentModal} aria-label="Close payment modal">
                ×
              </button>
            </div>

            <div className="payment-modal-body">
              <div className="payment-summary-card">
                <div>
                  <p className="payment-summary-label">Amount due</p>
                  <p className="payment-summary-value">₹{selectedCourse.price}</p>
                </div>
                <p className="payment-summary-type">Choose a payment method below</p>
              </div>

              <div className="payment-method-options">
                {[
                  { value: 'credit_card', label: 'Credit Card' },
                  { value: 'debit_card', label: 'Debit Card' },
                  { value: 'upi', label: 'UPI' },
                ].map((method) => (
                  <button
                    key={method.value}
                    type="button"
                    className={`payment-method-pill ${paymentMethod === method.value ? 'selected' : ''}`}
                    onClick={() => {
                      setPaymentMethod(method.value);
                      setPaymentError(null);
                    }}
                  >
                    {method.label}
                  </button>
                ))}
              </div>

              {paymentMethod !== 'upi' ? (
                <div className="payment-fields-grid">
                  <label>
                    Cardholder name
                    <input
                      type="text"
                      value={paymentInfo.cardName}
                      onChange={(e) => setPaymentInfo({ ...paymentInfo, cardName: e.target.value })}
                      placeholder="Name on card"
                    />
                  </label>
                  <label>
                    Card number
                    <input
                      type="text"
                      value={paymentInfo.cardNumber}
                      onChange={(e) => setPaymentInfo({ ...paymentInfo, cardNumber: e.target.value })}
                      placeholder="1234 5678 9012 3456"
                    />
                  </label>
                  <label>
                    Expiry date
                    <input
                      type="text"
                      value={paymentInfo.expiry}
                      onChange={(e) => setPaymentInfo({ ...paymentInfo, expiry: e.target.value })}
                      placeholder="MM/YY"
                    />
                  </label>
                  <label>
                    CVV
                    <input
                      type="password"
                      value={paymentInfo.cvv}
                      onChange={(e) => setPaymentInfo({ ...paymentInfo, cvv: e.target.value })}
                      placeholder="123"
                    />
                  </label>
                </div>
              ) : (
                <div className="payment-fields-grid">
                  <label>
                    UPI ID
                    <input
                      type="text"
                      value={paymentInfo.upiId}
                      onChange={(e) => setPaymentInfo({ ...paymentInfo, upiId: e.target.value })}
                      placeholder="example@bank"
                    />
                  </label>
                </div>
              )}

              {paymentError && <div className="payment-error">{paymentError}</div>}

              <div className="payment-action-row">
                <button className="payment-cancel-btn" onClick={closePaymentModal} type="button">
                  Cancel
                </button>
                <button
                  className="payment-submit-btn"
                  onClick={processPayment}
                  type="button"
                  disabled={isProcessingPayment}
                >
                  {isProcessingPayment ? 'Processing...' : `Pay ₹${selectedCourse.price} & Enroll`}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="courses-page">
        {notification && (
          <div className="courses-notification" role="status">
            {notification}
          </div>
        )}

      <div className="courses-left-column">
        <div className="courses-header">
          <h1 className="courses-title">Courses</h1>
          <p className="courses-subtitle">
            Master the future of technology with our specialized curriculum.
          </p>
        </div>

        <div className="courses-filters">
          {['All', 'Free', 'Paid'].map((type) => (
            <button
              key={type}
              type="button"
              className={`filter-pill ${activeFilter === type ? 'active' : ''}`}
              onClick={() => setActiveFilter(type)}
            >
              {type}
            </button>
          ))}
        </div>

        <div className="search-container">
          <Search className="search-icon" size={20} aria-hidden="true" />
          <input
            type="text"
            placeholder="Search courses, skills, or categories..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="courses-search"
            aria-label="Search courses"
          />
        </div>
      </div>

      <div className="courses-right-column">
        <div className="courses-list">
          {filteredCourses.length > 0 ? (
            filteredCourses.map((course) => (
              <CourseCard
                key={course.id}
                course={course}
                isEnrolled={enrolledCourseIds.includes(course.id)}
                onEnroll={handleCourseAction}
                onViewRoadmap={(course) => navigate(`/roadmap/${course.id}`)}
              />
            ))
          ) : (
            <div className="courses-empty" role="status">
              No courses found matching "{searchTerm}".
            </div>
          )}
        </div>
      </div>
    </div>
    </>
  );
};

export default Courses;