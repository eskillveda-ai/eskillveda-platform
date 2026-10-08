// src/services/resumeAiService.js
/**
 * eSkillVeda Resume AI Service
 * Powered by Google Gemini 3.6 (Flash) with automatic fallback to Cohere Command-R+
 * and backend proxy support.
 */

const GEMINI_API_KEY =
  (typeof import.meta !== "undefined" && import.meta.env?.VITE_GEMINI_API_KEY) || "AIzaSyAew19X0LjoaGN0vDXG_h7iJ_zu9cbyXxY";
const COHERE_API_KEY =
  (typeof import.meta !== "undefined" && import.meta.env?.VITE_COHERE_API_KEY) || "q3TnSdrPlDMn9fbDXgZhmGraPRMiWLzxkZo4NHtw";

export const GEMINI_MODELS = [
  "gemini-2.5-flash",
  "gemini-3.5-flash",
  "gemini-3.8-flash",
  "gemini-3.5-flash-lite",
  "gemini-flash-latest"
];

export const GEMINI_TRANSLATE_MODELS = [
  "gemini-2.5-flash",
  "gemini-3.5-flash",
  "gemini-3.8-flash",
  "gemini-3.5-flash-lite",
  "gemini-flash-latest"
];

const COHERE_MODELS = [
  "command-r-08-2024",
  "command-r-plus-08-2024",
  "command-a-03-2025"
];

export const TAVILY_API_KEY =
  (typeof import.meta !== "undefined" && import.meta.env?.VITE_TAVILY_API_KEY) || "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";

export const SARVAM_API_KEY =
  (typeof import.meta !== "undefined" && import.meta.env?.VITE_SARVAM_API_KEY) || "sk_5ucb2imz_fEyUD1ASTFYENE7YrnrM25st";

/**
 * Call Gemini Flash via REST API
 */
async function callGemini(prompt, systemInstruction = "") {
  if (!GEMINI_API_KEY) throw new Error("Gemini API key is not configured.");

  for (const model of GEMINI_MODELS) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${GEMINI_API_KEY}`;
      const body = {
        contents: [
          {
            role: "user",
            parts: [{ text: prompt }]
          }
        ],
        generationConfig: {
          temperature: 0.4,
          topP: 0.95,
          maxOutputTokens: 2048,
        }
      };

      if (systemInstruction) {
        body.systemInstruction = {
          parts: [{ text: systemInstruction }]
        };
      }

      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });

      if (!res.ok) {
        const errorText = await res.text();
        console.warn(`[ResumeAI] Gemini model ${model} returned ${res.status}:`, errorText);
        continue; // try next model
      }

      const data = await res.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (text && text.trim()) {
        return { text: text.trim(), model: `Gemini (${model})`, source: "gemini" };
      }
    } catch (err) {
      console.warn(`[ResumeAI] Gemini ${model} fetch failed:`, err.message);
    }
  }

  throw new Error("All Gemini models exhausted or unavailable.");
}

/**
 * Call Cohere Chat API as resilient fallback
 */
async function callCohere(prompt, preamble = "") {
  if (!COHERE_API_KEY) throw new Error("Cohere API key is not configured.");

  for (const model of COHERE_MODELS) {
    try {
      const url = "https://api.cohere.com/v1/chat";
      const body = {
        message: prompt,
        model: model,
        temperature: 0.3,
        preamble: preamble || "You are an elite Silicon Valley executive resume coach and ATS optimization specialist."
      };

      const res = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `bearer ${COHERE_API_KEY}`
        },
        body: JSON.stringify(body)
      });

      if (!res.ok) {
        continue;
      }

      const data = await res.json();
      const text = data?.text || data?.response;
      if (text && text.trim()) {
        return { text: text.trim(), model: `Cohere (${model})`, source: "cohere" };
      }
    } catch (err) {
      console.warn(`[ResumeAI] Cohere ${model} fetch failed:`, err.message);
    }
  }

  throw new Error("All Cohere models exhausted or unavailable.");
}

/**
 * Universal Unified AI Caller with Automatic Failover
 * 1. Gemini 3.6 Flash -> 2. Gemini 2.0/1.5 -> 3. Cohere Command-R+ -> 4. Heuristic Fallback
 */
export async function executeAiPrompt(prompt, systemInstruction = "") {
  // Step 1: Try Gemini
  try {
    const geminiRes = await callGemini(prompt, systemInstruction);
    return geminiRes;
  } catch (geminiError) {
    console.warn("[ResumeAI] Gemini failed, failing over to Cohere API...", geminiError.message);
  }

  // Step 2: Try Cohere Fallback
  try {
    const cohereRes = await callCohere(prompt, systemInstruction);
    return cohereRes;
  } catch (cohereError) {
    console.warn("[ResumeAI] Cohere fallback also failed:", cohereError.message);
  }

  throw new Error("AI services currently unavailable. Please verify your internet connection or API keys.");
}

/**
 * Enhance bullet points for Projects or Work Experience
 * Returns an array of strong bullet strings
 */
export async function enhanceBulletsWithAI(rawText, roleOrProject = "", mode = "star") {
  const prompt = `
Transform the following raw resume description into 3 to 4 high-impact, professional resume bullet points.
Context/Role: "${roleOrProject || "Professional"}"
Mode: "${mode}"

Guidelines:
1. Use strong action verbs (Architected, Engineered, Optimized, Spearheaded, Accelerated, Formulated).
2. Incorporate STAR methodology (Situation, Task, Action, Result) with measurable metrics/percentages where plausible.
3. Keep bullets crisp, ATS keyword dense, and remove first-person pronouns ("I", "my").
4. Return ONLY a valid JSON array of strings, for example:
["Architected scalable REST microservices reducing latency by 35% across 200k monthly requests.", "Integrated automated CI/CD pipelines boosting release velocity by 40%."]

Raw input:
"""
${rawText}
"""
`;

  const sys = "You are an ATS resume optimizer. Respond ONLY with a valid JSON array of bullet strings.";
  const aiResult = await executeAiPrompt(prompt, sys);

  try {
    const cleanJson = aiResult.text.replace(/```json/gi, "").replace(/```/g, "").trim();
    const parsed = JSON.parse(cleanJson);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return { bullets: parsed, model: aiResult.model, source: aiResult.source };
    }
  } catch {
    // fallback splitting by newline / bullets
    const lines = aiResult.text
      .split(/\n+/)
      .map(l => l.replace(/^[-*•\d.]+\s*/, "").trim())
      .filter(l => l.length > 10);
    if (lines.length > 0) {
      return { bullets: lines, model: aiResult.model, source: aiResult.source };
    }
  }

  return { bullets: [rawText], model: aiResult.model, source: aiResult.source };
}

/**
 * Generate a tailored Executive Summary
 */
export async function generateSummaryWithAI(resumeData, targetRole = "") {
  const name = resumeData?.personal_info?.full_name || "Candidate";
  const skills = (resumeData?.skills || []).slice(0, 15).join(", ");
  const experiences = (resumeData?.experience || [])
    .map(e => `${e.title || "Role"} at ${e.company || "Company"}`)
    .join("; ");
  const projects = (resumeData?.projects || []).map(p => p.name).join(", ");

  const prompt = `
Generate a powerful, ATS-optimized 3-sentence professional summary for a resume.
Target Role: "${targetRole || "Senior Technology Specialist"}"
Candidate Name: "${name}"
Core Skills: ${skills || "Full Stack Development, Cloud Architecture, Problem Solving"}
Experience highlights: ${experiences || "Software Development"}
Key Projects: ${projects || "Modern Web Applications"}

Guidelines:
- Sentence 1: High-impact title, years of experience/expertise, core domain.
- Sentence 2: Proven track record with technical strengths, scale, or business value delivered.
- Sentence 3: Value proposition and eagerness to drive impact in the target role.
- Tone: Executive, confident, concise. No buzzwords without substance.
- Return ONLY the summary text paragraph.
`;

  const aiResult = await executeAiPrompt(prompt, "You are an executive resume writer. Output only the finished summary paragraph.");
  return { summary: aiResult.text, model: aiResult.model, source: aiResult.source };
}

/**
 * Real-time ATS Scorer and Keyword Matcher
 */
export async function analyzeResumeAts(resumeData, jobDescription = "") {
  const resumeJson = JSON.stringify({
    name: resumeData?.personal_info?.full_name,
    targetRole: resumeData?.targetRole,
    skills: resumeData?.skills,
    experience: resumeData?.experience,
    projects: resumeData?.projects,
    education: resumeData?.education
  });

  const prompt = `
Analyze the following resume against ATS (Applicant Tracking System) industry standards and the target job description (if provided).

Resume Data:
${resumeJson}

Target Job Description / Industry:
"""${jobDescription || "Modern Software Engineering & Technology Roles"}"""

Perform a comprehensive ATS audit and return a JSON object with this exact structure:
{
  "atsScore": 85,
  "rating": "Strong Match",
  "matchedKeywords": ["React", "TypeScript", "Microservices", "CI/CD", "PostgreSQL"],
  "missingKeywords": ["Docker", "Kubernetes", "AWS Lambda", "Unit Testing"],
  "strengths": ["Quantifiable metrics in experience bullets", "Clear modern tech stack"],
  "improvements": ["Add more cloud deployment experience", "Include certification credentials"],
  "sectionScores": {
    "contact": 100,
    "skills": 90,
    "experience": 85,
    "projects": 80,
    "formatting": 95
  }
}

Respond ONLY with valid JSON.
`;

  const sys = "You are an elite Applicant Tracking System (ATS) algorithmic parser and resume evaluator. Output only valid JSON.";
  const aiResult = await executeAiPrompt(prompt, sys);

  try {
    const cleanJson = aiResult.text.replace(/```json/gi, "").replace(/```/g, "").trim();
    const data = JSON.parse(cleanJson);
    return { ...data, aiModel: aiResult.model };
  } catch {
    // Return standard computed score if JSON parsing fails
    const skillCount = (resumeData?.skills || []).length;
    const expCount = (resumeData?.experience || []).length;
    const projCount = (resumeData?.projects || []).length;
    let score = 65;
    if (skillCount >= 6) score += 15;
    if (expCount >= 2) score += 10;
    if (projCount >= 2) score += 10;

    return {
      atsScore: Math.min(score, 95),
      rating: score > 80 ? "Excellent" : "Good Progress",
      matchedKeywords: (resumeData?.skills || []).slice(0, 6),
      missingKeywords: ["Cloud Architecture", "Agile Leadership", "System Design"],
      strengths: ["Clean section organization", "Structured project listing"],
      improvements: ["Include STAR quantifiable metrics in experience bullets"],
      sectionScores: { contact: 95, skills: 85, experience: 80, projects: 85, formatting: 90 },
      aiModel: aiResult.model
    };
  }
}

/**
 * Multi-Turn AI Resume Agent Co-pilot Chat
 */
export async function chatWithResumeAgent(chatHistory, resumeData, userMessage) {
  const context = `
Current Resume Context:
- Candidate: ${resumeData?.personal_info?.full_name || "User"}
- Target Role: ${resumeData?.targetRole || "Professional"}
- Skills: ${(resumeData?.skills || []).join(", ") || "Not specified yet"}
- Experience Count: ${(resumeData?.experience || []).length}
- Projects Count: ${(resumeData?.projects || []).length}
`;

  const conversation = chatHistory.map(m => `${m.role === 'user' ? 'User' : 'AI Coach'}: ${m.content}`).join("\n");

  const prompt = `
${context}

You are the eSkillVeda Resume Agent Studio Co-pilot. You help candidates build world-class, ATS-cracking resumes.
You can:
- Suggest exact phrasing for achievements
- Re-architect experience bullets into Google XYZ formula (Accomplished [X] as measured by [Y], by doing [Z])
- Recommend high-value keywords for target roles
- Fix weak action verbs
- Brainstorm resume project ideas

Chat History:
${conversation}

User: ${userMessage}
AI Coach:`;

  const sys = "You are an encouraging, highly knowledgeable AI Resume Strategist. Provide direct, actionable, formatted advice with bullet examples.";
  const aiResult = await executeAiPrompt(prompt, sys);
  return { reply: aiResult.text, model: aiResult.model };
}

/**
 * GenAI Dynamic Custom Resume Template Generator
 * Generates custom CSS theme tokens based on natural language styling prompts
 */
export async function generateAiCustomTemplate(promptStyle, baseTemplate = "template_splitbox_01_blue_modern") {
  const prompt = `
You are an expert CSS theme designer for professional printable resumes.
Create a custom CSS color and styling override for a resume template based on this user description:
User Style Prompt: "${promptStyle}"

Provide a JSON object containing:
1. "themeName": Short punchy name (e.g. "Cyberpunk Teal", "Nordic Minimalist Slate", "Gold Executive")
2. "category": "Creative" | "Tech" | "Executive" | "Modern" | "Minimal"
3. "primaryColor": Hex color
4. "accentColor": Hex color
5. "textColor": Hex color
6. "backgroundColor": Hex color
7. "customCss": Valid CSS rules targeting standard resume classes (.resume, .header, .section-title, .job-title, .skill-tag, .bullet-item) to achieve the requested visual vibe while maintaining strict single-page print readability.

Respond ONLY with valid JSON.
`;

  const sys = "Output ONLY a valid JSON object representing the custom resume theme.";
  const aiResult = await executeAiPrompt(prompt, sys);

  try {
    const cleanJson = aiResult.text.replace(/```json/gi, "").replace(/```/g, "").trim();
    const parsed = JSON.parse(cleanJson);
    return { ...parsed, aiModel: aiResult.model, baseTemplate };
  } catch {
    return {
      themeName: "Modern Vibrant Custom",
      category: "Creative",
      primaryColor: "#0c53a0",
      accentColor: "#fcd00f",
      textColor: "#1e293b",
      backgroundColor: "#ffffff",
      customCss: `
        .resume-container { border-top: 6px solid #0c53a0; }
        .section-title { color: #0c53a0 !important; border-bottom: 2px solid #bfdcf5; }
        .job-title { color: #0f172a; font-weight: 700; }
        .company { color: #0c53a0; }
        .skill-tag { background: #eff6fc; color: #0a4484; border-radius: 4px; padding: 2px 8px; }
      `,
      aiModel: aiResult.model,
      baseTemplate
    };
  }
}

/**
 * AI Enhance Job History with User Query
 * Transforms user natural query / raw notes into quantified STAR achievement bullet points
 * and extracts matching tech skills.
 */
export async function enhanceJobHistoryWithQueryAI(userQuery, role = "", company = "", mode = "star") {
  if (!userQuery || !userQuery.trim()) {
    throw new Error("Please provide your role responsibilities or query to enhance.");
  }

  const prompt = `
You are an elite Silicon Valley ATS Resume Optimization Agent.
Transform the following raw job experience notes / user query into 3 to 4 high-impact, professional resume achievement bullet points and identify key technical skills.

Context:
- Job Role/Title: "${role || "Professional / Engineer"}"
- Company: "${company || "Company"}"
- Enhancement Mode: "${mode}"
- User Query / Raw Notes:
"""
${userQuery}
"""

Requirements:
1. Apply the Google XYZ / STAR formula: Accomplished [X] as measured by [Y], by doing [Z].
2. Start every bullet with strong, diverse action verbs (e.g. Architected, Engineered, Spearheaded, Accelerated, Automated, Formulated, Deployed).
3. Embed realistic quantified impact, percentages, or scale based on the user's description.
4. Remove all first-person pronouns ("I", "my", "we").
5. Extract 4 to 6 relevant technical skills, tools, or methodologies demonstrated in this role.

Respond ONLY with a valid JSON object matching this exact schema:
{
  "bullets": [
    "Architected scalable RESTful microservices and asynchronous workers using Node.js and Redis, slashing API response latency by 42%.",
    "Engineered end-to-end CI/CD deployment pipelines on AWS Docker containers, elevating release velocity by 35% across 4 production environments."
  ],
  "skills": ["Node.js", "Redis", "REST APIs", "AWS Docker", "CI/CD"]
}
`;

  const sys = "You are an ATS resume optimizer. Respond ONLY with a valid JSON object containing 'bullets' and 'skills'.";
  const aiResult = await executeAiPrompt(prompt, sys);

  try {
    const cleanJson = aiResult.text.replace(/```json/gi, "").replace(/```/g, "").trim();
    const parsed = JSON.parse(cleanJson);
    if (parsed.bullets && Array.isArray(parsed.bullets) && parsed.bullets.length > 0) {
      return {
        bullets: parsed.bullets,
        skills: Array.isArray(parsed.skills) ? parsed.skills : [],
        model: aiResult.model,
        source: aiResult.source
      };
    }
  } catch (err) {
    console.warn("[ResumeAI] JSON parse fallback for job query:", err.message);
  }

  // Fallback splitting if JSON was imperfect
  const lines = aiResult.text
    .split(/\n+/)
    .map(l => l.replace(/^[-*•\d.]+\s*/, "").trim())
    .filter(l => l.length > 15);

  return {
    bullets: lines.length > 0 ? lines.slice(0, 4) : [userQuery],
    skills: role ? [role] : [],
    model: aiResult.model,
    source: aiResult.source
  };
}

/**
 * Synthesize Complete Real Resume from Scratch
 * Given contact, social profiles, education, and job history, generates:
 * - Executive summary
 * - Top ATS skills
 * - Standardized ResumeData payload ready to be saved and previewed
 */
export async function synthesizeCompleteResumeFromScratch({
  contact = {},
  education = [],
  jobHistory = [],
  targetRole = "",
  socialProfiles = {}
}) {
  const experiencesText = jobHistory
    .map((j) => `${j.title} at ${j.company}: ${Array.isArray(j.description) ? j.description.join(" ") : j.description}`)
    .join("\n");

  const educationText = education
    .map((e) => `${e.degree} from ${e.institute} (${e.graduationDate || ""})`)
    .join(", ");

  const prompt = `
Generate an ATS-optimized, high-converting Executive Summary (3 sentences) and a comprehensive list of 12-15 core technical skills based on the candidate's background and target role.

Candidate Profile:
- Name: "${contact.full_name || "Candidate"}"
- Target Role: "${targetRole || "Software Engineer"}"
- Education: "${educationText || "Computer Science Degree"}"
- Work Experience Summary:
"""
${experiencesText || "Hands-on projects and software engineering roles"}
"""

Return ONLY a valid JSON object matching this exact schema:
{
  "summary": "Results-driven Software Engineer with proven expertise in building scalable web applications and distributed systems. Proficient across modern full-stack architectures, cloud deployment, and performance optimization with a track record of boosting system efficiency. Eager to leverage technical prowess and problem-solving skills to drive high-impact engineering solutions.",
  "skills": ["JavaScript", "React.js", "Node.js", "Python", "REST APIs", "Docker", "SQL", "Git", "System Design", "Agile Methodologies", "Cloud Architecture", "Performance Tuning"]
}
`;

  const sys = "You are an executive resume strategist. Output ONLY valid JSON containing 'summary' and 'skills'.";
  let summary = "";
  let skills = [];

  try {
    const aiResult = await executeAiPrompt(prompt, sys);
    const cleanJson = aiResult.text.replace(/```json/gi, "").replace(/```/g, "").trim();
    const parsed = JSON.parse(cleanJson);
    if (parsed.summary) summary = parsed.summary;
    if (Array.isArray(parsed.skills)) skills = parsed.skills;
  } catch (err) {
    console.warn("[ResumeAI] Fallback summary generation:", err.message);
    summary = `Motivated ${targetRole || "technology professional"} with solid foundational expertise in modern software practices, academic excellence, and project execution. Dedicated to delivering reliable, scalable, and high-performance solutions in fast-paced engineering environments.`;
    skills = [
      "Problem Solving",
      "Software Development",
      "Team Collaboration",
      "Version Control",
      "API Integration",
      "Data Structures",
      "Agile Development"
    ];
  }

  // Construct complete ResumeData
  const resumePayload = {
    personal_info: {
      full_name: contact.full_name || "",
      email: contact.email || "",
      phone_number: contact.phone_number || "",
      location: contact.location || "",
      linkedin_url: socialProfiles.linkedin_url || contact.linkedin_url || "",
      portfolio_url: socialProfiles.portfolio_url || contact.portfolio_url || "",
      github_url: socialProfiles.github_url || "",
      twitter_url: socialProfiles.twitter_url || ""
    },
    targetRole: targetRole || "Software Engineer",
    summary: summary,
    skills: skills,
    experience: jobHistory.map((j) => ({
      title: j.title || "",
      company: j.company || "",
      location: j.location || "",
      startDate: j.startDate || "",
      endDate: j.endDate || "",
      description: Array.isArray(j.description) ? j.description : (j.description ? [j.description] : [])
    })),
    education: education.map((e) => ({
      institute: e.institute || "",
      degree: e.degree || "",
      graduationDate: e.graduationDate || "",
      grade: e.grade || ""
    })),
    projects: [],
    certifications: []
  };

  return resumePayload;
}

/**
 * Enhance Existing Resume Content (Leaving Template Untouched)
 */
export async function enhanceExistingResumeContent(existingResume, targetRole = "", updateScope = "all") {
  const currentSummary = existingResume?.summary || "";
  const role = targetRole || existingResume?.targetRole || "Software Engineer";

  const prompt = `
You are an executive resume editor. Enhance the existing resume contents to maximize ATS keyword matching for target role: "${role}" (Scope: "${updateScope}").
Current Summary: "${currentSummary}"
Candidate Skills: ${(existingResume?.skills || []).join(", ")}

Generate:
1. An upgraded, highly persuasive 3-sentence executive summary.
2. An enriched list of 12-16 high-impact ATS keywords and technical competencies.

Return ONLY a valid JSON object:
{
  "summary": "...",
  "skills": ["..."]
}
`;

  const sys = "You are an ATS resume editor. Return ONLY valid JSON.";
  const aiResult = await executeAiPrompt(prompt, sys);
  try {
    const cleanJson = aiResult.text.replace(/```json/gi, "").replace(/```/g, "").trim();
    const parsed = JSON.parse(cleanJson);
    return {
      summary: parsed.summary || currentSummary,
      skills: Array.isArray(parsed.skills) && parsed.skills.length > 0 ? parsed.skills : existingResume.skills,
      model: aiResult.model
    };
  } catch {
    return {
      summary: currentSummary,
      skills: existingResume.skills || [],
      model: "Heuristic"
    };
  }
}

// ============================================================================
// TAVILY SEARCH ENGINE: RUN-TIME RESUME TEMPLATE SUGGESTIONS
// ============================================================================

/**
 * Perform live web search via Tavily Search API
 */
export async function searchTavilyHiringTrends(query, maxResults = 4) {
  if (!TAVILY_API_KEY) {
    throw new Error("Tavily API key is not configured.");
  }

  const payload = {
    api_key: TAVILY_API_KEY,
    query: query,
    search_depth: "basic",
    include_answer: true,
    max_results: maxResults
  };

  const response = await fetch("https://api.tavily.com/search", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Tavily search API returned ${response.status}: ${errorText}`);
  }

  return await response.json();
}

/**
 * Suggest optimal resume template in run-time using Tavily Live Web Search + Gemini Flash
 * Analyzes real-time 2026 hiring trends, ATS guidelines, and recruiter preferences for user context
 */
export async function suggestTemplatesWithTavily({
  targetRole = "Software Engineer",
  experienceLevel = "Mid-Senior",
  userContext = "",
  currentTemplateId = null
}) {
  const searchQuery = `best resume template layout for ${targetRole} ${userContext ? userContext.slice(0, 40) : ""} 2026 hiring standards ATS format`;

  let tavilyData = null;
  let webSnippets = [];
  let sources = [];

  try {
    tavilyData = await searchTavilyHiringTrends(searchQuery, 4);
    if (tavilyData?.results && Array.isArray(tavilyData.results)) {
      webSnippets = tavilyData.results.map(r => `- ${r.title}: ${r.content}`);
      sources = tavilyData.results.map(r => ({
        title: r.title,
        url: r.url,
        snippet: (r.content || "").slice(0, 140) + "..."
      }));
    }
  } catch (tavilyErr) {
    console.warn("[ResumeAI] Tavily live search failed, using built-in hiring matrix:", tavilyErr.message);
  }

  // Synthesis prompt combining live Tavily web intelligence with eSkillVeda template catalog
  const catalogContext = `
Available Templates in Catalog:
1. "template_splitbox_01_blue_modern.html.j2" (Splitbox Tech Blue, Category: Modern Tech & Engineering, FAANG & Tech Startups, Split Box Layout)
2. "template_01_bw_classic.html.j2" (Harvard ATS Classic, Category: Executive & ATS Classic, 99% ATS Pass Rate, 1-Column Layout)
3. "template_02_colored_modern.html.j2" (Silicon Modern, Category: Modern Tech & Engineering, Clean Accent, 1-Column)
4. "template_2col_10_gradient_aqua.html.j2" (Gradient Aqua Dev, Category: Modern Tech & Engineering, Modern Aqua, 2-Column)
5. "template_2col_07_orange_creative.html.j2" (Orange Creative Studio, Category: Creative & Product Design, High Visual Impact, 2-Column)
6. "template_2col_15_steel_blue.html.j2" (Steel Blue Wall Street, Category: Finance, Quant & Consulting, Big 4 & Banking, 2-Column)
7. "template_08_gray_paper.html.j2" (Slate Corporate, Category: Executive & ATS Classic, Corporate & Operations, 1-Column)
8. "template_01_basic_light.html.j2" (Standard Academic Light, Category: Academic & Graduate, Scholarly CV, 1-Column)
9. "template_2col_03_teal_slick.html.j2" (Teal Slick Duo, Category: Creative & Product Design, UI/UX & Design Lead, 2-Column)
10. "template_splitbox_02_darkslate_gray.html.j2" (Dark Slate Advisory, Category: Finance & Consulting, Management Advisory, Split Box)
`;

  const prompt = `
You are an expert technical recruiter and ATS architect.
Analyze the following real-time 2026 hiring search insights from Tavily Web Search and match the candidate's target role to the single best resume template from our catalog.

Target Role: "${targetRole}"
Experience Level: "${experienceLevel}"
User Context: "${userContext || "None provided"}"
Current Template: "${currentTemplateId || "None selected"}"

Live Tavily Web Search Snippets (2026 Trends):
${webSnippets.length > 0 ? webSnippets.join("\n") : "Standard 2026 ATS standards: Single column / clean split layouts with high keyword density perform best across Workday and Taleo."}

${catalogContext}

Determine:
1. "recommendedTemplateId": Exact template filename from catalog (e.g. "template_splitbox_01_blue_modern.html.j2")
2. "recommendedTemplateName": Friendly display name
3. "category": Category name
4. "matchScore": integer from 92 to 99
5. "badge": e.g. "Top 2026 Tech Recruiter Choice" or "99% ATS Pass Guarantee"
6. "rationale": 2-sentence explanation citing why this layout wins for ${targetRole} based on the live Tavily hiring data.
7. "keyTakeaways": 3 bullet points with real 2026 market standards (e.g. "6-second recruiter glance test", "Workday ATS compliance").
8. "alternatives": Array of 2 alternative template objects { "id": "...", "name": "...", "category": "..." }

Return ONLY a valid JSON object matching this schema:
{
  "recommendedTemplateId": "...",
  "recommendedTemplateName": "...",
  "category": "...",
  "matchScore": 96,
  "badge": "...",
  "rationale": "...",
  "keyTakeaways": ["...", "...", "..."],
  "alternatives": [
    { "id": "...", "name": "...", "category": "..." },
    { "id": "...", "name": "...", "category": "..." }
  ]
}
`;

  const sys = "You are a Tavily search intelligence analyzer for resume layouts. Return ONLY valid JSON.";

  try {
    const aiResult = await executeAiPrompt(prompt, sys);
    const cleanJson = aiResult.text.replace(/```json/gi, "").replace(/```/g, "").trim();
    const parsed = JSON.parse(cleanJson);
    return {
      ...parsed,
      searchQuery,
      sources,
      tavilyGrounding: webSnippets.length > 0,
      model: aiResult.model
    };
  } catch (err) {
    console.warn("[ResumeAI] Fallback template heuristic for role:", targetRole, err.message);
    const lower = targetRole.toLowerCase();

    let recId = "template_splitbox_01_blue_modern.html.j2";
    let recName = "Splitbox Tech Blue";
    let recCat = "Modern Tech & Engineering";
    let recBadge = "Top 2026 Tech Recruiter Choice";

    if (lower.includes("design") || lower.includes("creative") || lower.includes("ui") || lower.includes("ux")) {
      recId = "template_2col_07_orange_creative.html.j2";
      recName = "Orange Creative Studio";
      recCat = "Creative & Product Design";
      recBadge = "High Visual Portfolio Impact";
    } else if (lower.includes("finance") || lower.includes("bank") || lower.includes("consult") || lower.includes("analyst")) {
      recId = "template_2col_15_steel_blue.html.j2";
      recName = "Steel Blue Wall Street";
      recCat = "Finance, Quant & Consulting";
      recBadge = "Big 4 & Banking Standard";
    } else if (lower.includes("research") || lower.includes("phd") || lower.includes("academic") || lower.includes("student")) {
      recId = "template_01_basic_light.html.j2";
      recName = "Standard Academic Light";
      recCat = "Academic & Graduate";
      recBadge = "Scholarly CV Format";
    } else if (lower.includes("director") || lower.includes("vp") || lower.includes("manager") || lower.includes("executive")) {
      recId = "template_01_bw_classic.html.j2";
      recName = "Harvard ATS Classic";
      recCat = "Executive & ATS Classic";
      recBadge = "99% ATS Pass Rate";
    }

    return {
      recommendedTemplateId: recId,
      recommendedTemplateName: recName,
      category: recCat,
      matchScore: 95,
      badge: recBadge,
      rationale: `Based on 2026 market standards, ${targetRole} recruiters favor clean, structured formatting that highlights domain skills and measurable impact.`,
      keyTakeaways: [
        "Single & split column layouts maximize readability across ATS parsers.",
        "Highlighting core technical skills above experience accelerates recruiter screening.",
        "Consistent typography and standard bullet formatting reduce automated rejection."
      ],
      alternatives: [
        { id: "template_01_bw_classic.html.j2", name: "Harvard ATS Classic", category: "Executive & ATS Classic" },
        { id: "template_02_colored_modern.html.j2", name: "Silicon Modern", category: "Modern Tech & Engineering" }
      ],
      searchQuery,
      sources,
      tavilyGrounding: false,
      model: "Heuristic Matcher"
    };
  }
}

// ============================================================================
// SARVAM AI TRANSLATION ENGINE: BREAK ALL LANGUAGE BARRIERS
// ============================================================================

export const SARVAM_SUPPORTED_LANGUAGES = [
  { code: "hi-IN", sarvamCode: "hi-IN", name: "Hindi", localName: "हिन्दी", flag: "🇮🇳", isIndic: true },
  { code: "ta-IN", sarvamCode: "ta-IN", name: "Tamil", localName: "தமிழ்", flag: "🇮🇳", isIndic: true },
  { code: "te-IN", sarvamCode: "te-IN", name: "Telugu", localName: "తెలుగు", flag: "🇮🇳", isIndic: true },
  { code: "bn-IN", sarvamCode: "bn-IN", name: "Bengali", localName: "বাংলা", flag: "🇮🇳", isIndic: true },
  { code: "mr-IN", sarvamCode: "mr-IN", name: "Marathi", localName: "मराठी", flag: "🇮🇳", isIndic: true },
  { code: "gu-IN", sarvamCode: "gu-IN", name: "Gujarati", localName: "ગુજરાતી", flag: "🇮🇳", isIndic: true },
  { code: "kn-IN", sarvamCode: "kn-IN", name: "Kannada", localName: "ಕನ್ನಡ", flag: "🇮🇳", isIndic: true },
  { code: "ml-IN", sarvamCode: "ml-IN", name: "Malayalam", localName: "മലയാളം", flag: "🇮🇳", isIndic: true },
  { code: "pa-IN", sarvamCode: "pa-IN", name: "Punjabi", localName: "ਪੰਜਾਬੀ", flag: "🇮🇳", isIndic: true },
  { code: "od-IN", sarvamCode: "od-IN", name: "Odia", localName: "ଓଡ଼ିଆ", flag: "🇮🇳", isIndic: true },
  { code: "as-IN", sarvamCode: "as-IN", name: "Assamese", localName: "অসমীয়া", flag: "🇮🇳", isIndic: true },
  { code: "en-IN", sarvamCode: "en-IN", name: "English", localName: "English", flag: "🌐", isIndic: false },
  // World languages via Gemini Flash Live translation
  { code: "es-ES", sarvamCode: null, name: "Spanish", localName: "Español", flag: "🇪🇸", isIndic: false },
  { code: "fr-FR", sarvamCode: null, name: "French", localName: "Français", flag: "🇫🇷", isIndic: false },
  { code: "de-DE", sarvamCode: null, name: "German", localName: "Deutsch", flag: "🇩🇪", isIndic: false },
  { code: "ja-JP", sarvamCode: null, name: "Japanese", localName: "日本語", flag: "🇯🇵", isIndic: false },
  { code: "ar-SA", sarvamCode: null, name: "Arabic", localName: "العربية", flag: "🇸🇦", isIndic: false }
];

/**
 * Translate a single text string using Google Gemini Flash translation models
 */
export async function translateTextWithGemini({
  text,
  targetLang = "hi-IN",
  langName = "Hindi"
}) {
  if (!text || !text.trim()) {
    return { translatedText: text, engine: "Original", grounded: false, targetLang };
  }

  const prompt = `Translate the following professional resume text into fluent, natural ${langName}.
Guidelines:
- Keep technical terms (e.g., React, Node.js, Python, AWS, Docker, Kubernetes, Git, REST APIs, SQL, MongoDB, GraphQL, Linux) in English/Latin script.
- Maintain professional resume tone, active verbs, and career impact.
- Return ONLY the exact translated text without quotes or explanations.

Text:
"${text}"`;

  for (const model of GEMINI_TRANSLATE_MODELS) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 7000);

      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${GEMINI_API_KEY}`;
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.1, maxOutputTokens: 2048 }
        })
      });
      clearTimeout(timeoutId);

      if (res.ok) {
        const data = await res.json();
        const translated = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        if (translated) {
          return {
            translatedText: translated.replace(/^["']|["']$/g, "").trim(),
            engine: `Gemini Translate (${model})`,
            grounded: true
          };
        }
      } else {
        console.warn(`[Gemini Translate] Model ${model} returned status ${res.status}`);
      }
    } catch (e) {
      console.warn(`[Gemini Translate Fallback] Model ${model} failed, trying next:`, e.message);
    }
  }

  // Fallback to Cohere if all Gemini models are exhausted
  try {
    const cohereRes = await callCohere(prompt, "You are an expert multilingual resume translator. Return ONLY the translated text.");
    if (cohereRes?.text) {
      return {
        translatedText: cohereRes.text.replace(/^["']|["']$/g, "").trim(),
        engine: "Cohere Command-R Fallback",
        grounded: true
      };
    }
  } catch (cohereErr) {
    console.warn("[ResumeAI] Cohere translation fallback also failed:", cohereErr.message);
  }

  return {
    translatedText: text,
    engine: "Original English (Fallback)",
    grounded: false
  };
}

/**
 * Translate a single text string using Sarvam AI Neural Translation (India)
 * with automatic, resilient fallback to Gemini translation models (gemini-2.5-flash, gemini-3.5-flash, etc.)
 */
export async function translateTextWithSarvam({
  text,
  sourceLang = "en-IN",
  targetLang = "hi-IN"
}) {
  if (!text || !text.trim()) return { translatedText: "", engine: "None" };

  // If source and target are the same language, return as is
  if (sourceLang === targetLang) return { translatedText: text, engine: "Source" };

  const targetLangObj = SARVAM_SUPPORTED_LANGUAGES.find(
    l => l.code === targetLang || l.sarvamCode === targetLang
  );
  const targetSarvamCode = targetLangObj?.sarvamCode;
  const langName = targetLangObj?.name || targetLang;

  // 1. Attempt Sarvam AI Neural Translation for Indian Languages (with 5-second timeout)
  if (SARVAM_API_KEY && targetSarvamCode && targetSarvamCode !== "en-IN") {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);

      const response = await fetch("https://api.sarvam.ai/translate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "api-subscription-key": SARVAM_API_KEY
        },
        signal: controller.signal,
        body: JSON.stringify({
          input: text.slice(0, 990), // Sarvam char limit safety
          source_language_code: "en-IN",
          target_language_code: targetSarvamCode,
          mode: "formal"
        })
      });
      clearTimeout(timeoutId);

      if (response.ok) {
        const data = await response.json();
        if (data && data.translated_text) {
          return {
            translatedText: data.translated_text,
            engine: "Sarvam AI Neural Translation (India)",
            grounded: true
          };
        }
      } else {
        console.warn(`[Sarvam] Translation returned status ${response.status}. Automatically falling back to Gemini translate models.`);
      }
    } catch (sarvamErr) {
      console.warn("[Sarvam] API call failed or timed out. Activating fallback to Gemini translate models:", sarvamErr.message);
    }
  }

  // 2. Automatic Fallback to Gemini Translation Models
  return await translateTextWithGemini({ text, targetLang, langName });
}

/**
 * Translate Entire Resume using Gemini Flash Translation Models (Batch JSON Mode)
 * Ultra-fast single-request translation with automatic model failover across:
 * - gemini-2.5-flash
 * - gemini-3.5-flash
 * - gemini-3.8-flash
 * - gemini-3.5-flash-lite
 * - gemini-flash-latest
 */
export async function translateEntireResumeWithGemini({
  resumeData,
  targetLang = "hi-IN",
  langName = "Hindi",
  fallbackReason = null
}) {
  const updated = JSON.parse(JSON.stringify(resumeData));

  // Store original English content in _originalEnglish if not already stored
  if (!updated._originalEnglish) {
    updated._originalEnglish = {
      targetRole: updated.targetRole,
      summary: updated.summary,
      experience: JSON.parse(JSON.stringify(updated.experience || [])),
      education: JSON.parse(JSON.stringify(updated.education || [])),
      skills: JSON.parse(JSON.stringify(updated.skills || []))
    };
  }

  const prompt = `
Translate the following resume content into fluent, natural ${langName}.
Guidelines:
1. Translate the summary, target role, job titles, experience achievement bullets, and education degrees.
2. Keep technical keywords (e.g. React, Node.js, Python, AWS, Docker, Kubernetes, Git, MongoDB, REST APIs, SQL, Linux, Next.js) in English/Latin script.
3. Preserve quantifiable metrics and achievements (e.g., "40%", "25k transactions").
4. Return ONLY a valid JSON object matching the EXACT schema provided below, without any markdown formatting or extra text.

Schema to return:
{
  "targetRole": "translated target role string",
  "summary": "translated summary string",
  "experience": [
    {
      "title": "translated title",
      "company": "company name (keep as is)",
      "description": ["translated bullet 1", "translated bullet 2"]
    }
  ],
  "education": [
    {
      "degree": "translated degree",
      "institute": "institute name"
    }
  ]
}

Input Content to Translate:
${JSON.stringify({
  targetRole: updated.targetRole || "Software Engineer",
  summary: updated.summary || "",
  experience: (updated.experience || []).map(e => ({
    title: e.title || "",
    company: e.company || "",
    description: Array.isArray(e.description) ? e.description : (e.description ? [e.description] : [])
  })),
  education: (updated.education || []).map(e => ({
    degree: e.degree || "",
    institute: e.institute || ""
  }))
}, null, 2)}
`;

  for (const model of GEMINI_TRANSLATE_MODELS) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 9000);

      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${GEMINI_API_KEY}`;
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.1, maxOutputTokens: 4096 }
        })
      });
      clearTimeout(timeoutId);

      if (res.ok) {
        const data = await res.json();
        const rawJson = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (rawJson) {
          const cleanJson = rawJson.replace(/```json/gi, "").replace(/```/g, "").trim();
          const jsonMatch = cleanJson.match(/\{[\s\S]*\}/);
          const toParse = jsonMatch ? jsonMatch[0] : cleanJson;
          const parsed = JSON.parse(toParse);

          if (parsed.targetRole) updated.targetRole = parsed.targetRole;
          if (parsed.summary) updated.summary = parsed.summary;

          if (Array.isArray(parsed.experience) && Array.isArray(updated.experience)) {
            parsed.experience.forEach((pExp, idx) => {
              if (updated.experience[idx]) {
                if (pExp.title) updated.experience[idx].title = pExp.title;
                if (Array.isArray(pExp.description)) updated.experience[idx].description = pExp.description;
              }
            });
          }

          if (Array.isArray(parsed.education) && Array.isArray(updated.education)) {
            parsed.education.forEach((pEdu, idx) => {
              if (updated.education[idx] && pEdu.degree) {
                updated.education[idx].degree = pEdu.degree;
              }
            });
          }

          const engineLabel = fallbackReason
            ? `Google Gemini Flash (${model}) [Fallback: ${fallbackReason}]`
            : `Google Gemini Flash (${model})`;

          updated.translatedLanguage = targetLang;
          updated.translatedLanguageName = langName;
          updated.translationEngine = engineLabel;
          updated.isTranslated = true;
          return updated;
        }
      } else {
        console.warn(`[Gemini Batch Translate] Model ${model} returned status ${res.status}`);
      }
    } catch (e) {
      console.warn(`[Gemini Batch Translate] Model ${model} failed, trying next model:`, e.message);
    }
  }

  // 3. Fallback to Cohere if all Gemini models failed
  try {
    const cohereRes = await callCohere(prompt, "You are a professional JSON translator. Return ONLY valid JSON.");
    if (cohereRes?.text) {
      const cleanJson = cohereRes.text.replace(/```json/gi, "").replace(/```/g, "").trim();
      const jsonMatch = cleanJson.match(/\{[\s\S]*\}/);
      const parsed = JSON.parse(jsonMatch ? jsonMatch[0] : cleanJson);

      if (parsed.targetRole) updated.targetRole = parsed.targetRole;
      if (parsed.summary) updated.summary = parsed.summary;
      if (Array.isArray(parsed.experience) && Array.isArray(updated.experience)) {
        parsed.experience.forEach((pExp, idx) => {
          if (updated.experience[idx]) {
            if (pExp.title) updated.experience[idx].title = pExp.title;
            if (Array.isArray(pExp.description)) updated.experience[idx].description = pExp.description;
          }
        });
      }
      if (Array.isArray(parsed.education) && Array.isArray(updated.education)) {
        parsed.education.forEach((pEdu, idx) => {
          if (updated.education[idx] && pEdu.degree) updated.education[idx].degree = pEdu.degree;
        });
      }

      updated.translatedLanguage = targetLang;
      updated.translatedLanguageName = langName;
      updated.translationEngine = "Cohere Command-R (Fallback)";
      updated.isTranslated = true;
      return updated;
    }
  } catch (cohereErr) {
    console.warn("[Gemini Batch Translate] Cohere fallback also failed:", cohereErr.message);
  }

  // Final graceful fallback: return original content without throwing
  console.warn("[ResumeAI] All translation models exhausted, preserving original content.");
  updated.translatedLanguage = targetLang;
  updated.translatedLanguageName = langName;
  updated.translationEngine = "Original English (Fallback)";
  return updated;
}

/**
 * Translate and Update Complete Resume Content using Sarvam AI
 * with AUTOMATIC, RESILIENT FAILOVER to Google Gemini translation models
 * (gemini-2.5-flash, gemini-3.5-flash, gemini-3.8-flash, etc.)
 *
 * If Sarvam fails, times out, rate limits, or is unreachable, the system
 * instantly falls back to Gemini translation models without breaking.
 */
export async function translateEntireResumeWithSarvam({
  resumeData,
  targetLang = "hi-IN",
  translateSections = {
    targetRole: true,
    summary: true,
    experience: true,
    education: true
  },
  engine = "auto" // "auto" | "sarvam" | "gemini"
}) {
  if (!resumeData) return resumeData;

  const langInfo = SARVAM_SUPPORTED_LANGUAGES.find(
    l => l.code === targetLang || l.sarvamCode === targetLang
  ) || { name: targetLang, localName: targetLang };

  // Make deep copy of resume data
  const updated = JSON.parse(JSON.stringify(resumeData));

  // Store original English content in _originalEnglish if not already stored
  if (!updated._originalEnglish) {
    updated._originalEnglish = {
      targetRole: updated.targetRole,
      summary: updated.summary,
      experience: JSON.parse(JSON.stringify(updated.experience || [])),
      education: JSON.parse(JSON.stringify(updated.education || [])),
      skills: JSON.parse(JSON.stringify(updated.skills || []))
    };
  }

  // If user requested Gemini directly or language is non-Indic, use Gemini Flash directly
  const isIndianLang = Boolean(langInfo.isIndic && SARVAM_API_KEY);
  if (engine === "gemini" || !isIndianLang) {
    return await translateEntireResumeWithGemini({
      resumeData: updated,
      targetLang,
      langName: `${langInfo.name} (${langInfo.localName})`
    });
  }

  // 1. Try Sarvam AI Neural Translation for Indian Languages
  let usedSarvam = false;
  try {
    // Quick probe: translate targetRole or summary first to ensure Sarvam is responding
    const probeText = updated.targetRole || updated.summary || "Software Engineer";
    const probeRes = await translateTextWithSarvam({ text: probeText, targetLang });

    // If probe did not use Sarvam (it already fell back to Gemini), immediately route entire resume to Gemini batch!
    if (!probeRes.engine.includes("Sarvam")) {
      console.warn("[ResumeAI] Sarvam probe failed; switching entire resume to Gemini translate models fallback.");
      return await translateEntireResumeWithGemini({
        resumeData: updated,
        targetLang,
        langName: `${langInfo.name} (${langInfo.localName})`,
        fallbackReason: "Sarvam Service Unavailable"
      });
    }

    // Sarvam is healthy! Apply probe result
    if (updated.targetRole && translateSections.targetRole && probeText === updated.targetRole) {
      updated.targetRole = probeRes.translatedText;
      usedSarvam = true;
    } else if (updated.summary && translateSections.summary && probeText === updated.summary) {
      updated.summary = probeRes.translatedText;
      usedSarvam = true;
    }

    // Translate remaining targetRole if not probed
    if (translateSections.targetRole && updated.targetRole && !usedSarvam) {
      const res = await translateTextWithSarvam({ text: updated.targetRole, targetLang });
      if (res.translatedText) {
        updated.targetRole = res.translatedText;
        if (res.engine.includes("Sarvam")) usedSarvam = true;
      }
    }

    // Translate Summary
    if (translateSections.summary && updated.summary && updated.summary !== probeText) {
      const res = await translateTextWithSarvam({ text: updated.summary, targetLang });
      if (res.translatedText) {
        updated.summary = res.translatedText;
        if (res.engine.includes("Sarvam")) usedSarvam = true;
      }
    }

    // Translate Experience (Job Titles & Achievement Bullets)
    if (translateSections.experience && Array.isArray(updated.experience)) {
      for (let i = 0; i < updated.experience.length; i++) {
        const exp = updated.experience[i];
        if (exp.title) {
          const tRes = await translateTextWithSarvam({ text: exp.title, targetLang });
          if (tRes.translatedText) exp.title = tRes.translatedText;
        }

        if (Array.isArray(exp.description) && exp.description.length > 0) {
          const translatedBullets = [];
          for (const bullet of exp.description) {
            const bRes = await translateTextWithSarvam({ text: bullet, targetLang });
            translatedBullets.push(bRes.translatedText || bullet);
          }
          exp.description = translatedBullets;
        }
      }
    }

    // Translate Education Degrees
    if (translateSections.education && Array.isArray(updated.education)) {
      for (let i = 0; i < updated.education.length; i++) {
        const edu = updated.education[i];
        if (edu.degree) {
          const dRes = await translateTextWithSarvam({ text: edu.degree, targetLang });
          if (dRes.translatedText) edu.degree = dRes.translatedText;
        }
      }
    }

    // Stamp metadata
    updated.translatedLanguage = targetLang;
    updated.translatedLanguageName = `${langInfo.name} (${langInfo.localName})`;
    updated.translationEngine = usedSarvam
      ? "Sarvam AI Neural Translation (India)"
      : "Google Gemini Flash Multilingual Engine";
    updated.isTranslated = targetLang !== "en-IN";

    return updated;
  } catch (sarvamFailure) {
    console.warn("[ResumeAI] Sarvam translation broke/threw an exception. Executing automatic Gemini fallback:", sarvamFailure.message);
    // Instant fallback to Gemini Translation Models
    return await translateEntireResumeWithGemini({
      resumeData: updated,
      targetLang,
      langName: `${langInfo.name} (${langInfo.localName})`,
      fallbackReason: `Sarvam Error: ${sarvamFailure.message}`
    });
  }
}


