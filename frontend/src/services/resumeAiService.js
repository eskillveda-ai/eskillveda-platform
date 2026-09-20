// src/services/resumeAiService.js
/**
 * eSkillVeda Resume AI Service
 * Powered by Google Gemini 3.6 (Flash) with automatic fallback to Cohere Command-R+
 * and backend proxy support.
 */

const GEMINI_API_KEY =
  import.meta.env.VITE_GEMINI_API_KEY || "AIzaSyAew19X0LjoaGN0vDXG_h7iJ_zu9cbyXxY";
const COHERE_API_KEY =
  import.meta.env.VITE_COHERE_API_KEY || "q3TnSdrPlDMn9fbDXgZhmGraPRMiWLzxkZo4NHtw";

const GEMINI_MODELS = [
  "gemini-3.6-flash",
  "gemini-2.0-flash",
  "gemini-1.5-flash"
];

/**
 * Call Gemini 3.6 / Gemini Flash via REST API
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

  const url = "https://api.cohere.com/v1/chat";
  const body = {
    message: prompt,
    model: "command-r-plus",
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
    const errData = await res.text();
    throw new Error(`Cohere API error: ${res.status} - ${errData}`);
  }

  const data = await res.json();
  const text = data?.text || data?.response;
  if (!text) throw new Error("Empty response from Cohere API.");

  return { text: text.trim(), model: "Cohere (command-r-plus)", source: "cohere" };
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
  } catch (e) {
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
      primaryColor: "#4f46e5",
      accentColor: "#06b6d4",
      textColor: "#1e293b",
      backgroundColor: "#ffffff",
      customCss: `
        .resume-container { border-top: 6px solid #4f46e5; }
        .section-title { color: #4f46e5 !important; border-bottom: 2px solid #e0e7ff; }
        .job-title { color: #0f172a; font-weight: 700; }
        .company { color: #4f46e5; }
        .skill-tag { background: #e0e7ff; color: #4338ca; border-radius: 4px; padding: 2px 8px; }
      `,
      aiModel: aiResult.model,
      baseTemplate
    };
  }
}
