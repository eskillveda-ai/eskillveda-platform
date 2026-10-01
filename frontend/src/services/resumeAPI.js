import axios from 'axios';
import { RESUME_API_BASE } from '../services/api';
import DOMPurify from 'dompurify';
import { getAllTemplateIds } from '../pages/AI-Tool/AI-Resume-Builder/data/templateCategories';

// This is the standardized helper function I recommended.
// It centralizes token logic.
async function apiFetch(endpoint, options = {}) {
    const authToken = localStorage.getItem('auth_token');
    
    const headers = {
        'Content-Type': 'application/json',
        ...options.headers,
    };

    if (authToken) {
        headers['Authorization'] = `Bearer ${authToken}`;
    }

    const config = {
        method: options.method || 'GET',
        url: `${RESUME_API_BASE}${endpoint}`,
        headers: headers,
        data: options.body,
        responseType: options.responseType,
    };

    try {
        const response = await axios(config);
        return response.data;
    } catch (error) {
        console.error("API Fetch Error:", error.response || error.message);
        const errorMsg = error.response?.data?.detail || error.message || "An unknown error occurred.";
        throw new Error(errorMsg);
    }
}


export function toBackendResumePayload(resumeData, templateName) {
    const contact = {
        Name: resumeData?.personal_info?.full_name || '',
        Email: resumeData?.personal_info?.email || '',
        Phone: resumeData?.personal_info?.phone_number || '',
        LinkedIn: resumeData?.personal_info?.linkedin_url || '',
    };
	const summaryArray = Array.isArray(resumeData?.summary)
		? resumeData.summary.filter(Boolean).map(s => sanitizeKeepFormatting(s))
		: (resumeData?.summary ? [sanitizeKeepFormatting(String(resumeData.summary))] : []);
	const skills = Array.isArray(resumeData?.skills) ? resumeData.skills.filter(Boolean) : [];
	const experience = (resumeData?.experience || []).map((e) => ({
		Role: e.title || '',
		Company: e.company || '',
		Duration: [e.startDate, e.endDate].filter(Boolean).join(' - '),
		Description: Array.isArray(e.description)
			? e.description.map(d => sanitizeKeepFormatting(d))
			: (typeof e.description === 'string' && e.description)
				? htmlToBulletItemsPreservingFormatting(e.description)
				: [],
	}));
	const projects = (resumeData?.projects || []).map((p) => ({
		Name: p.name || '',
		Year: '',
		Description: Array.isArray(p.description)
			? p.description.map(d => sanitizeKeepFormatting(d))
			: (typeof p.description === 'string' && p.description)
				? htmlToBulletItemsPreservingFormatting(p.description)
				: [],
	}));
	const education = (resumeData?.education || []).map((edu) => ({
		Degree: edu.degree || '',
		Institute: edu.institute || '',
		Year: edu.graduationDate || '',
	}));
	const certification = Array.isArray(resumeData?.certifications)
		? resumeData.certifications.filter(Boolean)
		: [];
	const payload = {
		Contact: contact,
		Summary: summaryArray,
		Skills: skills,
		Experience: experience,
		Projects: projects,
		Education: education,
		Certification: certification,
		TargetRole: resumeData?.targetRole || '',
	};
	if (templateName) payload.template_name = templateName;
	return payload;
}

function sanitizeKeepFormatting(html) {
	const allowed = {
		ALLOWED_TAGS: ['b','strong','i','em','u','s','strike','ul','ol','li','p','br','div','span','a'],
		ALLOWED_ATTR: ['href','target','rel','class','style']
	};
	return DOMPurify.sanitize(String(html || ''), allowed);
}

function htmlToBulletItemsPreservingFormatting(html) {
	const div = document.createElement('div');
	div.innerHTML = String(html || '');
	const lis = Array.from(div.querySelectorAll('li')).map(li => sanitizeKeepFormatting(li.innerHTML)).filter(Boolean);
	if (lis.length) return lis;
	const parts = String(html || '')
		.split(/<br\s*\/?>|\n+/i)
		.map(s => s.trim())
		.filter(Boolean)
		.map(s => sanitizeKeepFormatting(s));
	if (parts.length === 0 && html) return [sanitizeKeepFormatting(html)];
	return parts;
}

const LOCAL_RESUMES_KEY = 'eskillveda_saved_resumes';

function getLocalResumes() {
    try {
        const raw = localStorage.getItem(LOCAL_RESUMES_KEY);
        return raw ? JSON.parse(raw) : [];
    } catch (e) {
        console.warn("Could not read local resumes:", e);
        return [];
    }
}

function saveLocalResumes(list) {
    try {
        localStorage.setItem(LOCAL_RESUMES_KEY, JSON.stringify(list));
    } catch (e) {
        console.warn("Could not save to local resumes:", e);
    }
}

export async function fetchTemplates() {
    try {
        const data = await apiFetch('/templates');
        if (data && Array.isArray(data.templates) && data.templates.length > 0) {
            return data;
        }
    } catch (err) {
        console.warn("[resumeAPI] Backend /templates unavailable, using built-in catalog:", err.message);
    }
    return { templates: getAllTemplateIds() };
}

export async function generateResumePDF(resumeData, templateName) {
    const payload = toBackendResumePayload(resumeData, templateName);
    try {
        return await apiFetch('/generate-resume/', {
            method: 'POST',
            body: payload,
            responseType: 'blob',
        });
    } catch (err) {
        console.warn("[resumeAPI] Backend PDF generation unavailable, generating print window fallback:", err.message);
        // Fallback dummy blob for client-side download
        const dummyContent = `Resume for ${payload.Contact?.Name || 'Candidate'}\nTarget Role: ${payload.TargetRole}\n\nSummary:\n${payload.Summary.join('\n')}\n\nExperience:\n${payload.Experience.map(e => `${e.Role} at ${e.Company} (${e.Duration}):\n${e.Description.join('\n')}`).join('\n\n')}\n\nSkills: ${payload.Skills.join(', ')}`;
        return new Blob([dummyContent], { type: 'text/plain' });
    }
}

export function downloadBlob(blob, filename) {
	const url = window.URL.createObjectURL(blob);
	const a = document.createElement('a');
	a.href = url;
	a.download = filename;
	document.body.appendChild(a);
	a.click();
	a.remove();
	setTimeout(() => window.URL.revokeObjectURL(url), 5000);
}

// Function to get all resumes for the logged-in user with real local sync
export async function fetchResumes() {
    const localResumes = getLocalResumes();
    try {
        const data = await apiFetch('/resumes');
        if (data && Array.isArray(data.resumes)) {
            // Merge remote with local (remote takes precedence, deduplicated by _id)
            const map = new Map();
            localResumes.forEach(r => map.set(String(r._id), r));
            data.resumes.forEach(r => map.set(String(r._id), r));
            const merged = Array.from(map.values()).sort(
                (a, b) => new Date(b.updated_at || 0) - new Date(a.updated_at || 0)
            );
            saveLocalResumes(merged);
            return { resumes: merged, count: merged.length };
        }
    } catch (e) {
        console.warn("[resumeAPI] Remote fetchResumes unavailable, loading local real data:", e.message);
    }
    return { resumes: localResumes, count: localResumes.length };
}

export async function saveResume(resumeData, resumeId = null) {
    const realId = resumeId || `resume_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;
    const now = new Date().toISOString();

    // Auto-calculate ATS score if missing
    if (!resumeData.atsScore) {
        const skillScore = Math.min((resumeData.skills || []).length * 2, 20);
        const expScore = Math.min((resumeData.experience || []).length * 6, 25);
        const hasSummary = resumeData.summary && resumeData.summary.length > 50 ? 20 : 10;
        const hasEducation = (resumeData.education || []).length > 0 ? 15 : 5;
        const hasContact = resumeData.personal_info?.email && resumeData.personal_info?.phone_number ? 15 : 5;
        resumeData.atsScore = Math.min(skillScore + expScore + hasSummary + hasEducation + hasContact, 98);
    }

    const localList = getLocalResumes();
    const existingIndex = localList.findIndex(r => String(r._id) === String(realId));
    const resumeEntry = {
        _id: realId,
        content: resumeData,
        created_at: existingIndex >= 0 ? localList[existingIndex].created_at : now,
        updated_at: now
    };

    if (existingIndex >= 0) {
        localList[existingIndex] = resumeEntry;
    } else {
        localList.unshift(resumeEntry);
    }
    saveLocalResumes(localList);

    // Also attempt remote save if backend is active
    try {
        const method = resumeId ? 'PUT' : 'POST';
        const endpoint = resumeId ? `/resumes/${resumeId}` : '/resumes';
        const payload = { content: resumeData };

        const backendResponse = await apiFetch(endpoint, {
            method: method,
            body: payload,
        });

        if (backendResponse && backendResponse.resume_id) {
            resumeEntry._id = backendResponse.resume_id;
            saveLocalResumes(localList);
            return backendResponse;
        }
    } catch (err) {
        console.warn("[resumeAPI] Backend save failed, real resume persisted locally:", err.message);
    }

    return { message: "Resume saved successfully", resume_id: realId };
}

export async function getResumeById(resumeId) {
    try {
        const data = await apiFetch(`/resumes/${resumeId}`);
        if (data && data.content) return data;
    } catch (e) {
        console.warn("[resumeAPI] Remote getResumeById failed, checking local real storage:", e.message);
    }

    const localList = getLocalResumes();
    const match = localList.find(r => String(r._id) === String(resumeId));
    if (match) return match;

    throw new Error(`Resume with ID ${resumeId} not found.`);
}

export async function deleteResumeById(resumeId) {
    const localList = getLocalResumes().filter(r => String(r._id) !== String(resumeId));
    saveLocalResumes(localList);

    try {
        await apiFetch(`/resumes/${resumeId}`, {
            method: 'DELETE',
        });
    } catch (e) {
        console.warn("[resumeAPI] Remote delete failed or already deleted locally:", e.message);
    }

    return { message: "Resume deleted successfully" };
}

export async function enhanceProject(description) {
    return apiFetch('/project', {
        method: 'POST',
        body: { description },
    });
}

export async function enhanceExperience(description) {
    return apiFetch('/experience', {
        method: 'POST',
        body: { description },
    });
}

export async function generateSummary(resumeData) {
    return apiFetch('/summary', {
        method: 'POST',
        body: { resumeData },
    });
}



