import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FileText, Plus, Search, Calendar, Tag, Loader, AlertCircle,
  Trash2, UploadCloud
} from 'lucide-react';
import './ResumeHomePage.css';
import { fetchResumes, deleteResumeById } from '../../../../services/resumeAPI';
import toast, { Toaster } from 'react-hot-toast';
import { useAuth } from '../../../../contexts/AuthContext.jsx';
import Pagination from '../../../../components/Pagination/Pagination';

const ResumeHomePage = () => {
  const [resumes, setResumes] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [uploadError, setUploadError] = useState(null);

  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const { isAuthenticated, loading: authLoading } = useAuth();

  useEffect(() => {
    const loadResumes = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchResumes();
        if (data && Array.isArray(data.resumes)) {
          const formattedResumes = data.resumes.map(resume => ({
            id: resume._id,
            name: resume.content?.personal_info?.full_name || 'Untitled Resume',
            jobTitle: resume.content?.targetRole || 'No target role',
            lastModified: resume.updated_at,
            tags: resume.content?.skills?.slice(0, 3) || [],
            fullData: resume.content,
            templateUsed: resume.content?.templateName || "Harvard ATS Classic",
            atsScore: resume.content?.atsScore || 88,
          }));
          setResumes(formattedResumes);
        } else {
          setResumes([]);
        }
      } catch (e) {
        console.error("Failed to fetch resumes:", e);
        setError("Could not load resumes. Please ensure you are logged in.");
      } finally {
        setLoading(false);
      }
    };
    if (isAuthenticated) {
      loadResumes();
    } else if (!authLoading) {
      setLoading(false);
      setResumes([]);
      setError("You must be logged in to view your resumes.");
    }
  }, [isAuthenticated, authLoading]);

  // Reset to page 1 when search term changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  // --- ADDED: Scroll to top when page changes ---
  useEffect(() => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  }, [currentPage]);

  const handleCreateNew = () => navigate('/resume-builder', { state: { fromHomepage: true } });
  const handleEdit = (resumeId) => navigate(`/resume-builder?resume_id=${resumeId}`, { state: { fromHomepage: true } });

  const formatBytes = (bytes) => {
    if (!bytes) return '0 KB';
    const units = ['B', 'KB', 'MB', 'GB'];
    let index = 0;
    let size = bytes;
    while (size >= 1024 && index < units.length - 1) {
      size /= 1024;
      index += 1;
    }
    return `${size.toFixed(1)} ${units[index]}`;
  };

  const handleFileSelect = async (file) => {
    if (!file) return;
    const acceptedFormats = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain'];
    if (!acceptedFormats.includes(file.type) && !file.name.match(/\.docx?$|\.txt$/i)) {
      setUploadError('Please upload a PDF, DOC, DOCX, or TXT resume file.');
      setUploadedFile(null);
      return;
    }

    let content = null;
    if (file.type.startsWith('text/') || file.name.endsWith('.txt')) {
      try {
        content = await file.text();
      } catch (err) {
        console.warn('Could not read text file content', err);
      }
    }

    const fileData = {
      name: file.name,
      type: file.type || 'document',
      size: file.size,
      uploadedAt: new Date().toISOString(),
      content,
    };
    setUploadedFile(fileData);
    setUploadError(null);
    window.sessionStorage.setItem('resumeUpload', JSON.stringify(fileData));
  };

  const handleUploadChange = (event) => {
    const file = event.target.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleClearUpload = () => {
    setUploadedFile(null);
    setUploadError(null);
    window.sessionStorage.removeItem('resumeUpload');
  };

  const handleContinueWithUpload = () => {
    if (!uploadedFile) return;
    navigate('/resume-builder', { state: { fromHomepage: true, uploadedResume: true } });
  };

  const handleUploadClick = () => fileInputRef.current?.click();

  /*
  const handleDownload = async (resume) => {
    const templateFileName = `${(resume.templateUsed || 'onyx').toLowerCase()}.html.j2`;
    toast.loading("Generating PDF...", { id: `pdf-${resume.id}` });
    try {
      const blob = await generateResumePDF(resume.fullData, templateFileName);
      const filename = `Resume_${(resume.name || 'Untitled').replace(/\s+/g, '_')}.pdf`;
      downloadBlob(blob, filename);
      toast.success("PDF Downloaded!", { id: `pdf-${resume.id}` });
    } catch (e) {
      toast.error("Could not generate PDF.", { id: `pdf-${resume.id}` });
    }
  };
  */

  const handleDelete = async (resumeId) => {
    const originalResumes = [...resumes];
    setResumes(resumes.filter(r => r.id !== resumeId));
    try {
      await deleteResumeById(resumeId);
      toast.success("Resume deleted successfully!");
    } catch (error) {
      console.error("Failed to delete resume:", error);
      toast.error("Failed to delete resume. Reverting changes.");
      setResumes(originalResumes);
    }
  };

  const formatDate = (dateString) => new Date(dateString).toLocaleString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

  // Simplified filtering logic
  const filteredResumes = useMemo(() => {
    if (!searchTerm) {
      return resumes;
    }
    return resumes.filter(r =>
      r.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.jobTitle?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [resumes, searchTerm]);

  // --- Simplified Pagination Logic ---
  const itemsPerPage = 5;

  const totalPages = useMemo(() => {
    // Standard calculation for total pages
    return Math.ceil(filteredResumes.length / itemsPerPage);
  }, [filteredResumes.length]);

  const paginatedResumes = useMemo(() => {
    // Standard logic to get the resumes for the current page
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return filteredResumes.slice(startIndex, endIndex);
  }, [filteredResumes, currentPage]);


  const renderContent = () => {
    if (loading || authLoading) return <div className="loading-state"><Loader className="animate-spin" size={48} /><p>Loading...</p></div>;
    if (error) return <div className="error-state"><AlertCircle size={48} /><p>{error}</p></div>;
    if (resumes.length === 0 && !loading) return <div className="empty-placeholder">You have no resumes. Create one to get started!</div>;
    if (filteredResumes.length === 0 && !loading) return <div className="empty-placeholder">No resumes found for "{searchTerm}".</div>;

    return paginatedResumes.map((resume) => (
      <div key={resume.id} className="resume-card" tabIndex={0} onClick={() => handleEdit(resume.id)}>
        <div className="resume-card-header">
          <div className="resume-icon"><FileText size={22} /></div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <span style={{ fontSize: '0.72rem', padding: '0.2rem 0.5rem', borderRadius: '4px', background: 'rgba(12, 83, 160, 0.1)', color: '#0c53a0', fontWeight: '700' }}>
              {resume.templateUsed?.replace('.html.j2', '')}
            </span>
            <span style={{ fontSize: '0.72rem', padding: '0.2rem 0.5rem', borderRadius: '4px', background: 'rgba(16, 185, 129, 0.15)', color: '#059669', fontWeight: '700' }}>
              ATS {resume.atsScore}%
            </span>
            <div className="resume-actions">
              <button title="Delete" onClick={(e) => { e.stopPropagation(); handleDelete(resume.id); }}><Trash2 size={16} /></button>
            </div>
          </div>
        </div>
        <div className="resume-card-info">
          <div className="resume-title">{resume.name}</div>
          <div className="resume-details"><Calendar size={16} /> {formatDate(resume.lastModified)}</div>
          {resume.jobTitle && <div className="resume-meta"><Tag size={16} /> {resume.jobTitle}</div>}
          <div className="resume-tags">
            {resume.tags?.map(tag => <span key={tag} className="resume-tag"><Tag size={13} /> {tag}</span>)}
          </div>
        </div>
      </div>
    ));
  };

  const totalResumes = resumes.length;

  return (
    <div className="homepage-container">
      <Toaster position="top-center" />
      <div className="resumes-left-column">
        <div className="homepage-header">
          <div className="resumes-title">Resume Docs & Management</div>
          <div className="resumes-subtitle">Create, manage, update templates & export your resumes with AI Agent workflows.</div>
        </div>
        <div className="homepage-hero-card">
          <div>
            <div className="hero-label">Resume Agent Studio</div>
            <h1 className="hero-title">Build tailored resumes for your next opportunity.</h1>
            <p className="hero-copy">Use AI-powered resume creation, upload existing drafts, switch templates, and keep your job applications ready with real saved resume documents.</p>
          </div>
          <div className="hero-actions">
            <button type="button" className="primary-btn" onClick={() => navigate('/resume-builder', { state: { openAgentWorkflow: true } })}>Create with AI Agent</button>
            <button type="button" className="secondary-btn" onClick={handleCreateNew}>Manual Studio</button>
            <button type="button" className="secondary-btn" onClick={handleUploadClick}>Upload existing file</button>
          </div>
          <div className="hero-stats">
            <div className="stat-pill">
              <span className="stat-value">{totalResumes}</span>
              <span className="stat-label">Resumes saved</span>
            </div>
            <div className="stat-pill">
              <span className="stat-value">{filteredResumes.length}</span>
              <span className="stat-label">Matching search</span>
            </div>
          </div>
        </div>
        <div className="resumes-controls">
          <div className="search-container">
            <Search className="search-icon" size={20} />
            <input
              className="resumes-search"
              placeholder="Search by name or job title..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="resumes-right-column">
        <div className="resumes-action-grid">
          <div className="create-card" onClick={handleCreateNew} tabIndex={0}>
            <div className="create-content"><div className="plus-icon"><Plus size={32} /></div><p>Start a new resume from scratch</p></div>
          </div>

          <div className="upload-card" onClick={() => fileInputRef.current?.click()} tabIndex={0}>
            <div className="upload-content">
              <div className="upload-icon"><UploadCloud size={32} /></div>
              <h3>Upload your current resume</h3>
              <p>Existing users can upload an existing resume to update it inside the builder.</p>
              <button type="button" className="upload-btn">Choose file</button>
            </div>
          </div>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.doc,.docx,.txt"
          onChange={handleUploadChange}
          style={{ display: 'none' }}
        />

        {uploadError && (
          <div className="upload-error-banner">{uploadError}</div>
        )}

        {uploadedFile && (
          <div className="upload-status-panel">
            <div>
              <div className="upload-status-title">Resume selected</div>
              <p className="upload-status-copy">{uploadedFile.name} • {formatBytes(uploadedFile.size)} • {uploadedFile.type || 'Document'}</p>
              {uploadedFile.content && <p className="upload-status-copy">Text preview is available for faster editing.</p>}
            </div>
            <div className="upload-status-actions">
              <button className="clear-upload-btn" onClick={handleClearUpload}>Remove file</button>
              <button className="continue-upload-btn" onClick={handleContinueWithUpload}>Continue to builder</button>
            </div>
          </div>
        )}

        <div className="resumes-grid">
          {renderContent()}
        </div>
        
        {totalPages > 1 && (
          <div className="pagination-wrapper">
            <Pagination 
              currentPage={currentPage}
              setPage={setCurrentPage}
              totalPages={totalPages}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default ResumeHomePage;

