// src/pages/app/ResumeBuilder/ResumeBuilder.jsx

import { useEffect, useState } from "react";
import { useResume } from "../context/useResume";
import toast, { Toaster } from "react-hot-toast";
import { useLocation, useNavigate } from "react-router-dom";
import {
    LucideUser, LucideWrench, LucideBriefcase, LucideFolderKanban, LucideAward,
    LucideGraduationCap, LucideAlignLeft,
} from "lucide-react";

// Component Imports
import ContactForm from "../components/Editor/ContactForm";
import SummaryForm from "../components/Editor/SummaryForm";
import SkillsForm from "../components/Editor/SkillsForm";
import ExperienceForm from "../components/Editor/ExperienceForm";
import ProjectsForm from "../components/Editor/ProjectsForm";
import CertificationsForm from "../components/Editor/CertificationsForm";
import EducationForm from "../components/Editor/EducationForm";
import EditorPanel from "../components/Editor/EditorPanel";
import LeftColumn from "../components/Editor/LeftColumn";
import ResumePreview from "../components/Preview/ResumePreview"; 
import AIStudioDrawer from "../components/AIStudio/AIStudioDrawer";

// API Imports
import { fetchTemplates, generateResumePDF, downloadBlob, saveResume, getResumeById, deleteResumeById } from "../../../../services/resumeAPI";
import "./ResumeBuilder.css";

const steps = [
    { label: "Personal", icon: LucideUser, component: ContactForm },
    { label: "Skills *", icon: LucideWrench, component: SkillsForm },
    { label: "Experience", icon: LucideBriefcase, component: ExperienceForm },
    { label: "Project", icon: LucideFolderKanban, component: ProjectsForm },
    { label: "Certification", icon: LucideAward, component: CertificationsForm },
    { label: "Education", icon: LucideGraduationCap, component: EducationForm },
    { label: "Summary", icon: LucideAlignLeft, component: SummaryForm },
];

const ResumeBuilder = () => {
    const { saved, resetResume, resumeData, setResumeData } = useResume();
    const [step, setStep] = useState(0);
    const [templates, setTemplates] = useState([]);
    const [template, setTemplate] = useState(""); 
    const [isDownloading, setIsDownloading] = useState(false);
    const [showPreview, setShowPreview] = useState(false);
    const [resumeId, setResumeId] = useState(null);
    const [isSaving, setIsSaving] = useState(false);
    const [uploadedResume, setUploadedResume] = useState(null);
    const [isAiStudioOpen, setIsAiStudioOpen] = useState(false);
    const [customCss, setCustomCss] = useState("");

    const location = useLocation();
    const navigate = useNavigate();

    useEffect(() => {
        const searchParams = new URLSearchParams(location.search);
        const id = searchParams.get('resume_id');
        
        if (id) {
            setResumeId(id);
            const loadResumeData = async () => {
                try {
                    toast.loading("Loading resume data...", { id: "resume-load" });
                    const data = await getResumeById(id);
                    if (data && data.content) {
                        setResumeData(data.content);
                        toast.success("Resume data loaded!", { id: "resume-load" });
                    } else {
                        toast.error("Could not find resume data.", { id: "resume-load" });
                        navigate("/dashboard");
                    }
                } catch (error) {
                    toast.error(`Failed to load resume data: ${error.message}`, { id: "resume-load" });
                    navigate("/dashboard");
                }
            };
            loadResumeData();
        } else {
            resetResume();
            setResumeId(null);
        }

        if (location.state?.openAgentWorkflow) {
            setIsAiStudioOpen(true);
        }
    }, [location, setResumeData, navigate, resetResume]);

    useEffect(() => {
        const storedUpload = window.sessionStorage.getItem('resumeUpload');
        if (storedUpload) {
            try {
                setUploadedResume(JSON.parse(storedUpload));
            } catch (error) {
                console.warn('Could not parse uploaded resume metadata', error);
            }
        }
    }, []);

    useEffect(() => {
        const loadTemplates = async () => {
            try {
                const response = await fetchTemplates();
                const templateList = response.templates;
                if (Array.isArray(templateList) && templateList.length > 0) {
                    setTemplates(templateList);
                    setTemplate(templateList[0]);
                } else {
                    setTemplates([]);
                }
            } catch (e) {
                console.error("Failed to load templates:", e);
                toast.error("Failed to load templates from backend");
            }
        };
        
        loadTemplates();
    }, []);

    useEffect(() => {
        const handleBeforeUnload = (e) => {
            if (isDownloading || isSaving) {
                e.preventDefault();
                e.returnValue = "Action in progress. Are you sure you want to leave?";
            }
        };
        window.addEventListener("beforeunload", handleBeforeUnload);
        return () => window.removeEventListener("beforeunload", handleBeforeUnload);
    }, [isDownloading, isSaving]);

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

    const handleClearUploadedResume = () => {
        window.sessionStorage.removeItem('resumeUpload');
        setUploadedResume(null);
        toast.success('Uploaded resume cleared.');
    };

    const handleApplyUploadedText = () => {
        if (!uploadedResume?.content) return;
        setResumeData((prev) => ({
            ...prev,
            summary: prev.summary || uploadedResume.content.slice(0, 1800),
        }));
        toast.success('Uploaded content added to your summary section.');
    };

    useEffect(() => {
        if (uploadedResume && isResumeEmpty(resumeData)) {
            setResumeData((prev) => ({
                ...prev,
                summary: `Resume file "${uploadedResume.name}" is ready for update. Use the builder sections and AI tools to refine it.`,
            }));
        }
    }, [uploadedResume, resumeData, setResumeData]);

    /**
     * Resets the form. If editing an existing resume, it only clears the fields.
     * If creating a new one, it navigates to the base URL.
     */
    const handleReset = () => {
        resetResume(); // Clears the form data from context
        toast.success("Form cleared!");
        setStep(0);
        setShowPreview(false);

        // If creating a new resume, ensure the URL is clean.
        // If editing, we stay on the page and preserve the resumeId.
        if (!resumeId) {
            navigate('/resume-builder');
        }
    };
    
    /**
     * Checks if the resume data object has any content.
     */
    const isResumeEmpty = (data) => {
        if (!data) return true;
        const { personal_info, summary, skills, experience, projects, certifications, education } = data;
        const isPersonalInfoEmpty = !personal_info || Object.values(personal_info).every(val => !val || String(val).trim() === '');
        const isSummaryEmpty = !summary || summary.trim() === '';
        const areArraysEmpty = [skills, experience, projects, certifications, education].every(arr => !arr || arr.length === 0);
        return isPersonalInfoEmpty && isSummaryEmpty && areArraysEmpty;
    };

    const handleDelete = async () => {
        if (!resumeId) {
            toast.error("This resume hasn't been saved yet and cannot be deleted.");
            return;
        }

        if (window.confirm("Are you sure you want to permanently delete this resume? This action cannot be undone.")) {
            const toastId = "delete-resume";
            toast.loading("Deleting resume...", { id: toastId });
            try {
                await deleteResumeById(resumeId);
                toast.success("Resume deleted successfully!", { id: toastId });
                resetResume(); // Also clear the form from context
                navigate('/resume-homepage');
            } catch (error) {
                toast.error(`Failed to delete resume: ${error.message}`, { id: toastId });
            }
        }
    };

    const handleSaveOrUpdate = async () => {
        if (isResumeEmpty(resumeData)) {
            if (resumeId) {
                // If existing resume is cleared and saved, treat as a delete request
                handleDelete();
            } else {
                // Prevent saving a new, empty resume
                toast.error("Cannot save an empty resume.");
            }
            return;
        }

        setIsSaving(true);
        const toastId = "save-resume";
        toast.loading(resumeId ? "Updating resume..." : "Saving resume...", { id: toastId });

        try {
            const response = await saveResume(resumeData, resumeId); 
            if (response && response.resume_id) {
                toast.success(resumeId ? "Resume updated successfully!" : "Resume saved successfully!", { id: toastId });
                navigate('/resume-homepage'); 
            } else {
                throw new Error("Invalid response from server");
            }
        } catch (error) {
            toast.error(`Failed to save resume: ${error.message}`, { id: toastId });
        } finally {
            setIsSaving(false);
        }
    };

    const handleDownloadPdf = async () => {
        if (!template) return toast.error("Pick a template first");
        if (isDownloading) return;

        setIsDownloading(true);
        try {
            toast.loading("Generating PDF...", { id: "pdf-download" });
            const blob = await generateResumePDF(resumeData, template);
            
            const fullName = resumeData.personal_info?.full_name || "Resume";
            const filename = `Resume_${fullName.replace(/[^a-z0-9]/gi, '_')}.pdf`;

            downloadBlob(blob, filename);
            toast.success("PDF downloaded!", { id: "pdf-download" });
        } catch {
            toast.error("PDF generation failed.", { id: "pdf-download" });
        } finally {
            setIsDownloading(false);
        }
    };

    return (
        <div className="resume-builder-page">
            <Toaster position="top-center" />

            {uploadedResume && (
                <div className="resume-upload-banner">
                    <div className="upload-banner-copy">
                        <p className="upload-banner-label">Resume upload detected</p>
                        <h2 className="upload-banner-title">{uploadedResume.name}</h2>
                        <p className="upload-banner-detail">{formatBytes(uploadedResume.size)} • {uploadedResume.type || 'Document'}</p>
                    </div>
                    <div className="upload-banner-actions">
                        <button className="banner-btn" onClick={handleClearUploadedResume}>Clear upload</button>
                        {uploadedResume.content && (
                            <button className="banner-btn primary" onClick={handleApplyUploadedText}>Add content to summary</button>
                        )}
                    </div>
                </div>
            )}

            <LeftColumn
                steps={steps}
                currentStep={step}
                onStepChange={setStep}
                template={template}
                onTemplateChange={setTemplate}
                templates={templates}
                isDownloading={isDownloading}
                onDownloadPdf={handleDownloadPdf}
                onReset={handleReset}
                onDelete={handleDelete}
                showPreview={showPreview}
                onTogglePreview={() => setShowPreview(!showPreview)}
                onOpenAIStudio={() => setIsAiStudioOpen(true)}
            />
            
            <EditorPanel
                steps={steps}
                currentStep={step}
                onStepChange={setStep}
                showPreview={showPreview}
                template={template}
                saved={saved}
                onSave={handleSaveOrUpdate}
                isSaving={isSaving}
                resumeId={resumeId}
                resumeData={resumeData}
                customCss={customCss}
                PreviewComponent={ResumePreview} 
            />

            {/* Gemini 3.6 & Cohere AI Resume Agent Studio Drawer */}
            <AIStudioDrawer
                isOpen={isAiStudioOpen}
                onClose={() => setIsAiStudioOpen(false)}
                resumeData={resumeData}
                setResumeData={setResumeData}
                currentTemplate={template}
                resumeId={resumeId}
                setResumeId={setResumeId}
                onSelectTemplate={(newTpl) => {
                    setTemplate(newTpl);
                    setShowPreview(true); // switch to live preview so user immediately sees their chosen template
                }}
                onApplyCustomCss={(css) => {
                    setCustomCss(css);
                    setShowPreview(true);
                }}
            />
        </div>
    );
};

export default ResumeBuilder;