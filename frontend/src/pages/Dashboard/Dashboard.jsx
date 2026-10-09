import React from 'react';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { useNavigate } from 'react-router-dom';
import StudentDashboard from './StudentDashboard';
import MentorDashboard from './MentorDashboard';
import toast from 'react-hot-toast';
import './Dashboard.css';

// Curated job postings across AI, Life Sciences, Robotics & Quantum
const curatedJobPostings = [
  {
    id: 'job-1',
    title: 'AI & LLM Systems Engineer',
    company: 'NeuralMesh AI Labs',
    location: 'Bangalore (Hybrid)',
    type: 'Full-time',
    salary: '₹18,00,000 - ₹28,00,000 / yr',
    domain: 'ai',
    skills: ['LangChain', 'Vector DBs', 'Python', 'RAG Architectures'],
    posted: '2 days ago',
    logo: '🤖'
  },
  {
    id: 'job-2',
    title: 'Cosmetics Formulation Scientist',
    company: 'BioOrganics Skincare Innovations',
    location: 'Mumbai / Remote',
    type: 'Full-time',
    salary: '₹14,00,000 - ₹22,00,000 / yr',
    domain: 'life-science',
    skills: ['Cosmetics Science', 'Organic Formulation', 'Emulsion Chemistry', 'GLP'],
    posted: '1 day ago',
    logo: '🌿'
  },
  {
    id: 'job-3',
    title: 'Clinical Research Associate (CRA - Phase II/III)',
    company: 'ClinPharma Global Research',
    location: 'Hyderabad (On-site)',
    type: 'Full-time',
    salary: '₹12,00,000 - ₹20,00,000 / yr',
    domain: 'life-science',
    skills: ['Clinical Trials', 'GCP Compliance', 'Protocol Design', 'EDC Platforms'],
    posted: '3 days ago',
    logo: '🧬'
  },
  {
    id: 'job-4',
    title: 'Autonomous Navigation & Robotics Engineer',
    company: 'RoboDynamics India',
    location: 'Pune (Hybrid)',
    type: 'Full-time',
    salary: '₹16,00,000 - ₹26,00,000 / yr',
    domain: 'robotics',
    skills: ['ROS 2', 'SLAM', 'C++', 'Computer Vision', 'LiDAR'],
    posted: '4 days ago',
    logo: '🦾'
  },
  {
    id: 'job-5',
    title: 'Quantum Algorithm Developer & Fellow',
    company: 'Q-Compute Horizons',
    location: 'Delhi NCR (Remote)',
    type: 'Full-time',
    salary: '₹22,00,000 - ₹35,00,000 / yr',
    domain: 'quantum',
    skills: ['Qiskit', 'Quantum Circuits', 'Linear Algebra', 'Python'],
    posted: 'Just now',
    logo: '⚛️'
  },
  {
    id: 'job-6',
    title: 'Full-Stack React 19 & Cloud Architect',
    company: 'VedaScale Technologies',
    location: 'Bengaluru / Remote',
    type: 'Full-time',
    salary: '₹15,00,000 - ₹25,00,000 / yr',
    domain: 'tech',
    skills: ['React 19', 'Next.js 15', 'TypeScript', 'Node.js', 'PostgreSQL'],
    posted: '3 days ago',
    logo: '💻'
  }
];

const Dashboard = () => {
  const { user, logout, updateUser } = useAuth();
  const navigate = useNavigate();

  // Strict role enforcement: Student and Mentor dashboards are strictly mutually exclusive
  const isMentor = user?.role === 'mentor';

  const handleLogout = () => {
    logout();
    navigate('/');
    toast.success('Logged out successfully');
  };

  const handleSwitchRole = (newRole) => {
    if (updateUser) {
      updateUser({ ...user, role: newRole });
    } else {
      localStorage.setItem('auth_user', JSON.stringify({ ...user, role: newRole }));
      window.location.reload();
    }
    toast.success(`Switched to ${newRole === 'mentor' ? 'Mentor Studio' : 'Student Portal'} view`, {
      icon: newRole === 'mentor' ? '🛡️' : '🎓'
    });
  };

  // 1. STRICT MENTOR ROLE AUTHORIZATION:
  // When a mentor logs in, they only see the dedicated Mentor Studio
  // (1:1 Calls pipeline, Courses progress, Student progress tracking, and AI Course Creator)
  if (isMentor) {
    return (
      <MentorDashboard
        user={user}
        onLogout={handleLogout}
        onSwitchToStudent={() => handleSwitchRole('student')}
      />
    );
  }

  // 2. STRICT STUDENT ROLE AUTHORIZATION:
  // When a student logs in, they only see the personal Student Dashboard
  // (Enrolled courses, AI Resume builder, Mock interviews, Job postings, Applications)
  return (
    <StudentDashboard
      user={user}
      onApplyMentor={() => navigate('/mentor-onboarding')}
      onSwitchToMentor={() => handleSwitchRole('mentor')}
      curatedJobPostings={curatedJobPostings}
      onLogout={handleLogout}
    />
  );
};

export default Dashboard;