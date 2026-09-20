import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Briefcase, MapPin, DollarSign, Building2, Sparkles, ArrowRight, ExternalLink, ShieldCheck, Clock } from 'lucide-react';

const featuredJobsData = [
  {
    id: 'job-1',
    role: 'Full-Stack GenAI Engineer',
    company: 'Nexus AI Labs',
    logo: '🤖',
    packageRange: '₹18 - ₹28 LPA',
    experience: '1 - 3 yrs',
    location: 'Bengaluru / Remote',
    type: 'Full-Time',
    tags: ['React 19', 'LangChain', 'FastAPI', 'Python'],
    posted: '2 days ago',
    applicantsCount: '48 Applicants',
    badge: 'Hot Job'
  },
  {
    id: 'job-2',
    role: 'Senior Frontend Architect',
    company: 'CloudScale Technologies',
    logo: '⚡',
    packageRange: '₹22 - ₹34 LPA',
    experience: '3 - 6 yrs',
    location: 'Hyderabad / Hybrid',
    type: 'Full-Time',
    tags: ['Next.js 15', 'TypeScript', 'Tailwind', 'Microfrontends'],
    posted: '1 day ago',
    applicantsCount: '32 Applicants',
    badge: 'Urgent'
  },
  {
    id: 'job-3',
    role: 'DevOps & Kubernetes Engineer',
    company: 'FinStack Global',
    logo: '🛡️',
    packageRange: '₹16 - ₹25 LPA',
    experience: '2 - 4 yrs',
    location: 'Pune / Remote',
    type: 'Full-Time',
    tags: ['Docker', 'Kubernetes', 'AWS', 'Terraform', 'CI/CD'],
    posted: 'Just now',
    applicantsCount: '19 Applicants',
    badge: 'Direct Interview'
  },
  {
    id: 'job-4',
    role: 'Product UI/UX Designer',
    company: 'HyperGrowth Media',
    logo: '🎨',
    packageRange: '₹12 - ₹20 LPA',
    experience: '1 - 3 yrs',
    location: 'Mumbai / Remote',
    type: 'Full-Time',
    tags: ['Figma', 'Design Systems', 'User Research', 'Prototyping'],
    posted: '3 days ago',
    applicantsCount: '54 Applicants',
    badge: 'Actively Hiring'
  }
];

const FeaturedJobsSection = () => {
  const navigate = useNavigate();

  return (
    <section className="ott-jobs-section" aria-label="Featured Jobs and Hiring Leads">
      <div className="ott-section-header-row" style={{ padding: '0 4%', marginBottom: '0.85rem' }}>
        <div className="ott-section-title-wrap">
          <div className="ott-ai-section-pill" style={{ background: 'rgba(59, 130, 246, 0.15)', borderColor: 'rgba(59, 130, 246, 0.35)', color: '#93c5fd' }}>
            <Briefcase size={13} className="text-blue-400" />
            <span>Verified Career Openings</span>
          </div>
          <h2 className="ott-section-title">
            <Building2 size={22} color="#fbb03b" />
            Top Tech Roles & Hiring Opportunities
          </h2>
        </div>

        <button 
          type="button"
          onClick={() => navigate('/hiring-platform')}
          className="ott-view-all-tools-link"
        >
          <span>Hiring Platform</span>
          <ArrowRight size={14} />
        </button>
      </div>

      {/* Jobs Grid */}
      <div className="ott-jobs-grid" style={{ padding: '0 4%' }}>
        {featuredJobsData.map((job) => (
          <div 
            key={job.id}
            className="ott-job-card"
            onClick={() => navigate('/hiring-platform')}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                navigate('/hiring-platform');
              }
            }}
          >
            {/* Top row: Company & Role */}
            <div className="ott-job-card-top">
              <div className="ott-job-company-wrap">
                <span className="ott-job-logo">{job.logo}</span>
                <div>
                  <h3 className="ott-job-role">{job.role}</h3>
                  <span className="ott-job-company-name">{job.company}</span>
                </div>
              </div>
              <span className={`ott-job-badge ${job.badge.toLowerCase().replace(' ', '-')}`}>
                {job.badge}
              </span>
            </div>

            {/* Compensation & Meta */}
            <div className="ott-job-meta-row">
              <div className="ott-job-meta-item package">
                <DollarSign size={14} />
                <span>{job.packageRange}</span>
              </div>
              <div className="ott-job-meta-item">
                <MapPin size={14} />
                <span>{job.location}</span>
              </div>
              <div className="ott-job-meta-item">
                <Clock size={14} />
                <span>{job.experience}</span>
              </div>
            </div>

            {/* Skills Pills */}
            <div className="ott-job-tags">
              {job.tags.map((tag, i) => (
                <span key={i} className="ott-job-tag-pill">
                  {tag}
                </span>
              ))}
            </div>

            {/* Footer Apply CTA */}
            <div className="ott-job-footer">
              <span className="ott-job-posted-time">{job.posted} • {job.applicantsCount}</span>
              <div className="ott-job-apply-btn">
                <span>AI Match & Apply</span>
                <ArrowRight size={14} />
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default FeaturedJobsSection;
