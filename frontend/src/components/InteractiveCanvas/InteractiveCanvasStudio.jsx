import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Presentation,
  Tv,
  FileDown,
  Printer,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  ExternalLink,
  Copy,
  Check,
  Sparkles,
  Volume2,
  Lightbulb,
  Zap,
  Bookmark,
  Layers,
  GraduationCap,
  Eye,
  Workflow,
  Download,
  Share2,
  Eraser,
  PenTool,
  Pointer,
  RotateCcw,
  Cpu,
  Atom,
  Compass,
  Activity,
  HelpCircle,
  CheckCircle2,
  BookOpen,
  ArrowRight,
  MessageSquare,
  Play,
  Pause,
  Square,
  Mic,
  Radio,
  BarChart3,
  FileText,
  X
} from 'lucide-react';
import GeminiMarkdownRenderer from '../GeminiRenderer/GeminiMarkdownRenderer';
import './InteractiveCanvasStudio.css';

/**
 * Generates an SVG Scientific Diagram for any educational concept
 */
function renderDynamicConceptSVG(title = '', subject = 'Science', chalkColor = '#38bdf8', visualNodes = null) {
  const lower = (title + ' ' + subject).toLowerCase();

  // 1. Optics / Light / Refraction / Reflection
  if (/light|optics|reflection|refraction|mirror|lens|ray/i.test(lower)) {
    return (
      <svg viewBox="0 0 640 240" className="smartboard-svg-canvas" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="opticsGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={chalkColor} stopOpacity="0.8" />
            <stop offset="100%" stopColor="#fde047" stopOpacity="0.9" />
          </linearGradient>
          <filter id="glowEffect" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>
        {/* Background Grid Lines */}
        <line x1="40" y1="120" x2="600" y2="120" stroke="rgba(255,255,255,0.18)" strokeWidth="1.5" strokeDasharray="5,5" />
        <line x1="320" y1="20" x2="320" y2="220" stroke="rgba(255,255,255,0.3)" strokeWidth="2" />
        <text x="330" y="35" fill="#94a3b8" fontSize="11" fontFamily="sans-serif">Normal (N)</text>

        {/* Medium boundary */}
        <rect x="40" y="120" width="560" height="100" fill="rgba(56, 189, 248, 0.08)" rx="4" />
        <text x="50" y="110" fill="#cbd5e1" fontSize="12" fontWeight="bold">Medium 1: Air (n₁)</text>
        <text x="50" y="145" fill="#38bdf8" fontSize="12" fontWeight="bold">Medium 2: Glass / Water (n₂ &gt; n₁)</text>

        {/* Incident Ray */}
        <line x1="120" y1="40" x2="320" y2="120" stroke="#fde047" strokeWidth="3.5" filter="url(#glowEffect)" />
        <circle cx="120" cy="40" r="5" fill="#fde047" />
        <polygon points="215,75 228,82 222,90" fill="#fde047" />
        <text x="130" y="55" fill="#fde047" fontSize="12" fontWeight="bold">Incident Ray</text>

        {/* Refracted Ray (Bends toward Normal) */}
        <line x1="320" y1="120" x2="480" y2="210" stroke={chalkColor} strokeWidth="3.5" filter="url(#glowEffect)" />
        <polygon points="405,162 418,172 410,179" fill={chalkColor} />
        <text x="490" y="215" fill={chalkColor} fontSize="12" fontWeight="bold">Refracted Ray</text>

        {/* Angle Arcs */}
        <path d="M 320 80 A 40 40 0 0 0 285 106" fill="none" stroke="#fde047" strokeWidth="2" />
        <text x="290" y="75" fill="#fde047" fontSize="11" fontWeight="bold">∠i</text>

        <path d="M 320 160 A 40 40 0 0 0 355 140" fill="none" stroke={chalkColor} strokeWidth="2" />
        <text x="345" y="175" fill={chalkColor} fontSize="11" fontWeight="bold">∠r</text>

        {/* Law of Refraction Box */}
        <rect x="420" y="30" width="180" height="50" rx="6" fill="#1e293b" stroke="rgba(255,255,255,0.2)" />
        <text x="510" y="50" fill="#f8fafc" fontSize="11" fontWeight="bold" textAnchor="middle">Snell's Law:</text>
        <text x="510" y="68" fill="#38bdf8" fontSize="12" fontWeight="bold" textAnchor="middle">n₁ sin(i) = n₂ sin(r)</text>
      </svg>
    );
  }

  // 2. Electricity / Circuits / Ohm's Law / Resistance / Current / Voltage
  if (/electric|circuit|ohm|current|voltage|resistor|battery|joule|magnetic|induction/i.test(lower)) {
    return (
      <svg viewBox="0 0 640 240" className="smartboard-svg-canvas" xmlns="http://www.w3.org/2000/svg">
        {/* Outer Loop Wire */}
        <rect x="70" y="40" width="500" height="150" rx="8" fill="none" stroke="#64748b" strokeWidth="2.5" />

        {/* Battery / DC Voltage Source */}
        <line x1="70" y1="100" x2="70" y2="130" stroke="#38bdf8" strokeWidth="5" />
        <line x1="60" y1="108" x2="60" y2="122" stroke="#64748b" strokeWidth="3" />
        <text x="30" y="118" fill="#38bdf8" fontSize="13" fontWeight="bold">+ V -</text>
        <text x="30" y="138" fill="#94a3b8" fontSize="10">DC Supply</text>

        {/* Resistor Zig-Zag Pattern */}
        <polyline points="255,40 270,30 285,50 300,30 315,50 330,30 345,50 360,30 375,50 385,40" fill="none" stroke="#f43f5e" strokeWidth="3.5" />
        <text x="320" y="20" fill="#fda4af" fontSize="12" fontWeight="bold" textAnchor="middle">Resistor (R = V / I)</text>

        {/* Current Flow Direction Arrow */}
        <polygon points="460,35 480,40 460,45" fill="#fde047" />
        <text x="470" y="24" fill="#fde047" fontSize="12" fontWeight="bold">Current I ──▶</text>

        {/* Ammeter / Bulb */}
        <circle cx="570" cy="115" r="22" fill="#1e293b" stroke="#4ade80" strokeWidth="2.5" />
        <text x="570" y="121" fill="#4ade80" fontSize="13" fontWeight="bold" textAnchor="middle">A</text>
        <text x="570" y="155" fill="#94a3b8" fontSize="11" textAnchor="middle">Ammeter</text>

        {/* Ohm's Law Formula Badge */}
        <rect x="230" y="110" width="180" height="60" rx="8" fill="rgba(15, 23, 42, 0.9)" stroke="rgba(255,255,255,0.2)" />
        <text x="320" y="132" fill="#f8fafc" fontSize="12" fontWeight="bold" textAnchor="middle">Ohm's Formulation</text>
        <text x="320" y="155" fill="#38bdf8" fontSize="15" fontWeight="bold" textAnchor="middle">V = I · R</text>
      </svg>
    );
  }

  // 3. Chemistry / Chemical Reaction / Acids / Bases / Metals / Atoms
  if (/chemical|reaction|acid|base|metal|atom|molecule|carbon|salt|redox|combustion/i.test(lower)) {
    return (
      <svg viewBox="0 0 640 240" className="smartboard-svg-canvas" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="chemGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#0284c7" stopOpacity="0.1" />
          </linearGradient>
          <linearGradient id="chemGrad2" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#4ade80" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#16a34a" stopOpacity="0.1" />
          </linearGradient>
        </defs>

        {/* Reactants Container */}
        <rect x="40" y="45" width="200" height="150" rx="10" fill="url(#chemGrad1)" stroke="#38bdf8" strokeWidth="2" strokeDasharray="3,3" />
        <text x="140" y="75" fill="#38bdf8" fontSize="13" fontWeight="bold" textAnchor="middle">REACTANTS (Left)</text>
        <circle cx="100" cy="130" r="24" fill="#1e293b" stroke="#38bdf8" strokeWidth="2.5" />
        <text x="100" y="135" fill="#fde047" fontSize="14" fontWeight="bold" textAnchor="middle">A</text>
        <text x="140" y="135" fill="#ffffff" fontSize="16" fontWeight="bold" textAnchor="middle">+</text>
        <circle cx="180" cy="130" r="24" fill="#1e293b" stroke="#38bdf8" strokeWidth="2.5" />
        <text x="180" y="135" fill="#fde047" fontSize="14" fontWeight="bold" textAnchor="middle">B</text>
        <text x="140" y="178" fill="#94a3b8" fontSize="11" textAnchor="middle">Bond Cleavage (Energy In)</text>

        {/* Transformation Arrow */}
        <line x1="255" y1="120" x2="385" y2="120" stroke="#fde047" strokeWidth="3" />
        <polygon points="380,113 398,120 380,127" fill="#fde047" />
        <text x="320" y="105" fill="#fde047" fontSize="11" fontWeight="bold" textAnchor="middle">Δ (Heat / Catalyst)</text>
        <text x="320" y="145" fill="#94a3b8" fontSize="10" textAnchor="middle">Reorganization</text>

        {/* Products Container */}
        <rect x="400" y="45" width="200" height="150" rx="10" fill="url(#chemGrad2)" stroke="#4ade80" strokeWidth="2" />
        <text x="500" y="75" fill="#4ade80" fontSize="13" fontWeight="bold" textAnchor="middle">PRODUCTS (Right)</text>
        <rect x="440" y="106" width="120" height="48" rx="8" fill="#1e293b" stroke="#4ade80" strokeWidth="2.5" />
        <text x="500" y="135" fill="#4ade80" fontSize="15" fontWeight="bold" textAnchor="middle">A—B (Compound)</text>
        <text x="500" y="178" fill="#cbd5e1" fontSize="11" textAnchor="middle">+ Energy / Precipitate</text>
      </svg>
    );
  }

  // 4. Default Universal 3-Stage Process Flowchart
  const rawNodes = visualNodes && Array.isArray(visualNodes) && visualNodes.length >= 3 ? visualNodes : [
    { step: 1, title: 'Input / Cause', description: 'Fundamental conditions & forces', badge: 'Initial State' },
    { step: 2, title: 'Transformation Mechanism', description: 'Governing physical or chemical process', badge: 'Core Law' },
    { step: 3, title: 'Observed Outcome', description: 'Resulting motion, work, or equilibrium', badge: 'Final Result' }
  ];

  const nodes = rawNodes.slice(0, 3).map((n, idx) => {
    const rawTitle = typeof n === 'string' ? n : (n?.title || n?.name || `Stage ${idx + 1}`);
    const rawDesc = typeof n === 'string' ? '' : (n?.description || n?.desc || '');
    return {
      step: n?.step || idx + 1,
      title: String(rawTitle).replace(/[*#>`]/g, '').trim(),
      description: String(rawDesc || 'Key phase in the scientific mechanism.').replace(/[*#>`]/g, '').trim(),
      badge: n?.badge || `Stage ${idx + 1}`
    };
  });

  return (
    <svg viewBox="0 0 640 220" className="smartboard-svg-canvas" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="nodeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#1e293b" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#0f172a" stopOpacity="0.95" />
        </linearGradient>
      </defs>

      {/* Node 1 */}
      <rect x="30" y="40" width="165" height="140" rx="10" fill="url(#nodeGrad)" stroke={chalkColor} strokeWidth="2" />
      <rect x="45" y="55" width="60" height="20" rx="4" fill="rgba(56, 189, 248, 0.2)" />
      <text x="75" y="69" fill={chalkColor} fontSize="10" fontWeight="bold" textAnchor="middle">STAGE 1</text>
      <text x="112" y="102" fill="#ffffff" fontSize="13" fontWeight="bold" textAnchor="middle">{(nodes[0].title || '').slice(0, 18)}</text>
      <text x="112" y="125" fill="#94a3b8" fontSize="10.5" textAnchor="middle">{(nodes[0].description || '').slice(0, 26)}</text>
      <text x="112" y="142" fill="#94a3b8" fontSize="10.5" textAnchor="middle">{(nodes[0].description || '').slice(26, 52)}</text>

      {/* Arrow 1 -> 2 */}
      <line x1="200" y1="110" x2="240" y2="110" stroke="#fde047" strokeWidth="3" />
      <polygon points="236,104 246,110 236,116" fill="#fde047" />

      {/* Node 2 */}
      <rect x="250" y="40" width="165" height="140" rx="10" fill="url(#nodeGrad)" stroke="#fde047" strokeWidth="2" />
      <rect x="265" y="55" width="60" height="20" rx="4" fill="rgba(253, 224, 71, 0.2)" />
      <text x="295" y="69" fill="#fde047" fontSize="10" fontWeight="bold" textAnchor="middle">STAGE 2</text>
      <text x="332" y="102" fill="#ffffff" fontSize="13" fontWeight="bold" textAnchor="middle">{(nodes[1].title || '').slice(0, 18)}</text>
      <text x="332" y="125" fill="#94a3b8" fontSize="10.5" textAnchor="middle">{(nodes[1].description || '').slice(0, 26)}</text>
      <text x="332" y="142" fill="#94a3b8" fontSize="10.5" textAnchor="middle">{(nodes[1].description || '').slice(26, 52)}</text>

      {/* Arrow 2 -> 3 */}
      <line x1="420" y1="110" x2="460" y2="110" stroke="#4ade80" strokeWidth="3" />
      <polygon points="456,104 466,110 456,116" fill="#4ade80" />

      {/* Node 3 */}
      <rect x="470" y="40" width="150" height="140" rx="10" fill="url(#nodeGrad)" stroke="#4ade80" strokeWidth="2" />
      <rect x="485" y="55" width="60" height="20" rx="4" fill="rgba(74, 222, 128, 0.2)" />
      <text x="515" y="69" fill="#4ade80" fontSize="10" fontWeight="bold" textAnchor="middle">STAGE 3</text>
      <text x="545" y="102" fill="#ffffff" fontSize="13" fontWeight="bold" textAnchor="middle">{(nodes[2].title || '').slice(0, 18)}</text>
      <text x="545" y="125" fill="#94a3b8" fontSize="10.5" textAnchor="middle">{(nodes[2].description || '').slice(0, 24)}</text>
      <text x="545" y="142" fill="#94a3b8" fontSize="10.5" textAnchor="middle">{(nodes[2].description || '').slice(24, 48)}</text>
    </svg>
  );
}

/**
 * Intelligent Dynamic LLM Response Parser for Smartboard
 * Extracts any number of steps, formulas ($$...$$), diagrams, tables, and analogies dynamically.
 */
function parseLLMResponseToSmartboard(rawText = '', subject = 'Science', classLevel = '10', board = 'CBSE', chapter = null) {
  if (!rawText || typeof rawText !== 'string') {
    return {
      title: chapter?.title || `${subject} Visual Learning`,
      subtitle: `${board} Class ${classLevel} • ${subject}`,
      formulas: [],
      diagramBlocks: [],
      processSteps: [
        { step: 1, title: 'Concept Intent', description: 'Initial conditions and physical principles.', badge: 'Stage 1' },
        { step: 2, title: 'Transformation Mechanism', description: 'Active physical, mathematical or chemical interaction.', badge: 'Stage 2' },
        { step: 3, title: 'Observed Law & Result', description: 'Measurable syllabus output and SI units.', badge: 'Stage 3' }
      ],
      keySections: [],
      tables: [],
      callouts: [],
      fullMarkdown: rawText
    };
  }

  // 1. Extract Title
  let title = chapter?.title || `${subject} Core Mechanism`;
  const titleMatch = rawText.match(/^#\s+(.+)$/m) || rawText.match(/^##\s+(.+)$/m) || rawText.match(/\*\*([^*]+)\*\*/);
  if (titleMatch && titleMatch[1] && titleMatch[1].length < 60) {
    title = titleMatch[1].replace(/[*#>`]/g, '').trim();
  }

  // 2. Extract Mathematical Formulas ($$...$$ and major $...$)
  const formulas = [];
  const blockFormulaRegex = /\$\$([\s\S]*?)\$\$/g;
  let fMatch;
  while ((fMatch = blockFormulaRegex.exec(rawText)) !== null) {
    const eq = fMatch[1].trim();
    if (eq && !formulas.some(f => f.equation === `$$${eq}$$`)) {
      formulas.push({
        equation: `$$${eq}$$`,
        raw: eq,
        variables: 'Governing syllabus formulation'
      });
    }
  }

  if (formulas.length === 0) {
    const inlineFormulaRegex = /\$([^$\n]{3,60})\$/g;
    let infMatch;
    while ((infMatch = inlineFormulaRegex.exec(rawText)) !== null) {
      const inEq = infMatch[1].trim();
      if (inEq.includes('=') || inEq.includes('\\frac') || inEq.includes('\\cdot') || inEq.includes('^')) {
        if (!formulas.some(f => f.equation === `$${inEq}$`)) {
          formulas.push({
            equation: `$${inEq}$`,
            raw: inEq,
            variables: 'Core relation from explanation'
          });
        }
      }
    }
  }

  // 3. Extract Diagram code blocks (```diagram ... ``` or ```flowchart ... ``` or ```ascii ... ```)
  const diagramBlocks = [];
  const diagramRegex = /```(?:diagram|flowchart|mermaid|ascii|box)?\s*([\s\S]*?)```/g;
  let dMatch;
  while ((dMatch = diagramRegex.exec(rawText)) !== null) {
    const diag = dMatch[1].trim();
    if (diag.length > 5 && (diag.includes('──▶') || diag.includes('->') || diag.includes('|') || diag.includes('[') || diag.includes('---'))) {
      diagramBlocks.push(diag);
    }
  }

  // 4. Extract Dynamic Process Steps / Stages (1. ..., Step 1: ..., Stage 1: ...)
  const processSteps = [];
  const lines = rawText.split('\n');
  const stepRegex = /^(?:(?:\d+\.|\*|-)\s+)?(?:(?:\*\*|\*|#+\s*)?(?:Step|Stage|Phase|Part)\s*(\d+)[:.]?\s*([^*#:\n]+)(?:\*\*|\*)?[:\s-]*(.*)|(\d+)\.\s+\*\*([^*]+)\*\*[:\s-]*(.*)|(\d+)\.\s+([^\n]+))/i;
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    const match = line.match(stepRegex);
    if (match) {
      const stepNum = match[1] || match[4] || match[6] || (processSteps.length + 1);
      const stepTitle = (match[2] || match[5] || match[7] || `Stage ${stepNum}`).replace(/[*#>`]/g, '').trim();
      let stepDesc = (match[3] || match[6] || match[7] || '').replace(/[*#>`]/g, '').trim();
      
      if (!stepDesc && i + 1 < lines.length && !lines[i + 1].trim().match(stepRegex) && !lines[i + 1].trim().startsWith('#')) {
        stepDesc = lines[i + 1].trim();
        i++;
      }

      if (stepTitle.length > 2 && stepTitle.length < 80) {
        processSteps.push({
          step: parseInt(stepNum) || processSteps.length + 1,
          title: stepTitle,
          description: stepDesc || 'Key phase in the scientific process flow.',
          badge: `Phase ${stepNum}`
        });
      }
    }
  }

  // Fallback 3 default stages if no numbered steps found
  const finalSteps = processSteps.length > 0 ? processSteps : [
    { step: 1, title: 'Initial Conditions & Cause', description: 'System setup, applied forces, and physical parameters.', badge: 'Stage 1' },
    { step: 2, title: 'Transformation & Scientific Law', description: 'Governing physical, chemical, or biological interaction.', badge: 'Stage 2' },
    { step: 3, title: 'Observed Phenomenon & SI Units', description: 'Measurable resulting values, motion, or equilibrium.', badge: 'Stage 3' }
  ];

  // 5. Extract Callouts (> [!NOTE], > [!TIP], > [!WARNING], > Note:, > Analogy:)
  const callouts = [];
  const calloutRegex = /^>\s*(\[!NOTE\]|\[!TIP\]|\[!WARNING\]|\[!CAUTION\]|\[!FORMULA\]|Note:|Analogy:|Important:|Tip:)?\s*([\s\S]*?)(?=(?:\n[^\n>])|\n*$)/gm;
  let cMatch;
  while ((cMatch = calloutRegex.exec(rawText)) !== null) {
    const tag = (cMatch[1] || '').toLowerCase();
    const text = cMatch[2].trim();
    if (text.length > 5) {
      const type = tag.includes('warn') || tag.includes('caut') ? 'warning' : tag.includes('form') || tag.includes('law') ? 'law' : tag.includes('exam') ? 'exam' : 'analogy';
      callouts.push({ tag, text, type });
    }
  }

  return {
    title,
    subtitle: `${board} Class ${classLevel} • ${subject}`,
    formulas: formulas.length > 0 ? formulas : [
      { equation: '$$F = m \\cdot a$$', variables: 'Standard governing formulation & SI units' }
    ],
    diagramBlocks,
    processSteps: finalSteps,
    callouts,
    fullMarkdown: rawText
  };
}

/**
 * Intelligent SmartBoard Slide Presentation Synthesizer (Up to 12 Slides, Zero Empty Slides)
 */
function synthesizeTeacherSlides(text = '', chapterTitle = '', subject = 'Science', classLevel = '10', plannerSlides = null, chapterTopics = []) {
  if (plannerSlides && Array.isArray(plannerSlides) && plannerSlides.length >= 3) {
    return plannerSlides.map((s, idx) => ({
      id: idx + 1,
      slideNumber: s.slideNumber || idx + 1,
      title: s.title || `Part ${idx + 1}: ${chapterTitle || subject}`,
      badge: s.badge || (idx === 0 ? 'Concept Hook' : idx === 1 ? 'Visual Mechanism' : idx === 2 ? 'Formulas & Laws' : idx === plannerSlides.length - 1 ? 'Exam Pro-Tip' : `Sub-Topic ${idx}`),
      teacherNotes: s.teacherNotes || s.content || 'Core pedagogical concept explanation with mathematical formulation.',
      takeaway: s.takeaway || 'High-yield textbook takeaway for board exams.'
    }));
  }

  const topicName = chapterTitle || subject;
  const topics = (chapterTopics && chapterTopics.length > 0) ? chapterTopics : [
    `${topicName} Fundamentals & Definitions`,
    `${topicName} Chemical & Physical Mechanisms`,
    `${topicName} Mathematical Formulations & Laws`,
    `${topicName} Real-World Experiments & Observations`,
    `${topicName} Board Examination High-Yield Problems`
  ];

  const generatedSlides = [
    {
      id: 1,
      slideNumber: 1,
      title: `1. Hook & Introduction: ${topicName}`,
      badge: 'Concept Hook',
      teacherNotes: text ? `${text.slice(0, 450)}...\n\n- **Core Concept**: Governs behavior in Class ${classLevel} ${subject}.` : `### Why Does This Phenomenon Happen?\n\nWelcome to **${topicName}** in Class ${classLevel} ${subject}. In daily life and nature, every physical reaction, circuit, and motion follows strict conservation laws.\n\n- **Core Definition**: Fundamental principle governing how matter, energy, and variables behave in this domain.\n- **Intuitive Analogy**: Imagine pushing an empty cart vs a loaded cart; the amount of required effort changes according to exact physical laws!`,
      takeaway: `Core Syllabus Law: Always identify the initial state and governing system conditions.`
    },
    {
      id: 2,
      slideNumber: 2,
      title: '2. Visual Mechanism & Concept Flow',
      badge: 'Visual Mechanism',
      teacherNotes: `### Step-by-Step Mechanism\n\n\`\`\`diagram\n[Initial State / Cause] ──▶ [Transformation & Energy Flow] ──▶ [Observed Phenomenon]\n\`\`\`\n\n1. **Stage 1 (Cause)**: Applied external force, thermal energy, or concentration gradient.\n2. **Stage 2 (Interaction)**: Molecular collisions, field lines, or mathematical relationships take effect.\n3. **Stage 3 (Outcome)**: Equilibrium state, acceleration, or product formation with measurable values.`,
      takeaway: `Visual Takeaway: Trace cause and effect sequentially through the system flow.`
    },
    {
      id: 3,
      slideNumber: 3,
      title: '3. Mathematical Formulations & SI Units',
      badge: 'Formulas & Laws',
      teacherNotes: `### Governing Equations & SI Units\n\n$$F = m \\cdot a \\quad \\text{or} \\quad \\text{Standard Governing Formulation}$$\n\n| Variable | Physical Meaning | Standard SI Unit |\n| :--- | :--- | :--- |\n| **$F$** | Net Force / Quantity | Newton ($\\text{N}$) |\n| **$m$** | Mass / Invariant | Kilogram ($\\text{kg}$) |\n| **$a$** | Rate of Change / Acceleration | $\\text{m/s}^2$ |\n\n> **Worked Numerical Tip**: Always list *Given* values first and convert to standard SI units before applying formulas.`,
      takeaway: `Standard SI Convention: Units must match (e.g. meters, seconds, Joules).`
    }
  ];

  // If subtopics are present, add slides for each subtopic up to 12 slides
  topics.slice(0, 7).forEach((t, i) => {
    generatedSlides.push({
      id: generatedSlides.length + 1,
      slideNumber: generatedSlides.length + 1,
      title: `${generatedSlides.length + 1}. Sub-Topic: ${t}`,
      badge: `Sub-Topic ${i + 1}`,
      teacherNotes: `### In-Depth Concept: ${t}\n\nKey learning objectives and breakdown for **${t}** in ${classLevel}th grade curriculum:\n\n- **Principle**: Explores specific reactions, mathematical identities, and laboratory procedures.\n- **Application**: Crucial for numerical and reasoning questions in board exams.`,
      takeaway: `Master the key definitions, diagrams, and formulas in ${t}.`
    });
  });

  // Final slides: Worked Example & Exam Strategy
  generatedSlides.push({
    id: generatedSlides.length + 1,
    slideNumber: generatedSlides.length + 1,
    title: `${generatedSlides.length + 1}. Board Exam Strategy & Diagnostic Self-Check`,
    badge: 'Examiner Pro Tip',
    teacherNotes: `### High-Yield Board Exam Strategy\n\n- **Examiner Pro-Tip**: In CBSE/State Board exams, 1 mark is allocated for stating the governing law/formula, 1 mark for substitution, and 1 mark for the final boxed answer with SI units!\n- **Common Student Pitfall**: Forgetting unit conversions (e.g. converting $\\text{cm}$ to $\\text{m}$ or $\\text{g}$ to $\\text{kg}$).\n\n### Diagnostic Self-Check Question\n*If the input magnitude doubles while resistance or mass remains constant, what happens to the output?*\n> **Answer**: It doubles proportionally according to the direct linear relationship!`,
    takeaway: `Exam Winner Rule: State the law, show steps clearly, and box your final answer.`
  });

  return generatedSlides.slice(0, 12);
}

function LiveStreamingVisualBuilder({ concept, board, classLevel, subject }) {
  const [stage, setStage] = useState(1);
  const [progress, setProgress] = useState(20);
  const [logs, setLogs] = useState([
    `> Initializing VidyAI Multi-Agent Planner for [${concept || subject}]...`,
    `> Grounding in ${board} Class ${classLevel} syllabus curriculum guidelines...`
  ]);

  useEffect(() => {
    const t1 = setTimeout(() => {
      setStage(2);
      setProgress(48);
      setLogs((prev) => [
        ...prev,
        `> Synthesizing interactive vector visual schematic (Ray Optics / Circuits / Process Flow)...`,
        `> Setting focal geometries and formula parameters...`
      ]);
    }, 600);

    const t2 = setTimeout(() => {
      setStage(3);
      setProgress(78);
      setLogs((prev) => [
        ...prev,
        `> Crafting 4-slide teacher presentation deck (Hook, Mechanism, Formulas, Pro-Tips)...`,
        `> Enforcing zero empty placeholder guarantee...`
      ]);
    }, 1200);

    const t3 = setTimeout(() => {
      setStage(4);
      setProgress(96);
      setLogs((prev) => [
        ...prev,
        `> Compiling printable revision handout with KaTeX equations and board rubrics...`,
        `> Finalizing interactive SmartBoard visuals...`
      ]);
    }, 1800);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [concept, board, classLevel, subject]);

  return (
    <div className="live-streaming-builder-container">
      <div className="live-stream-header">
        <div className="live-stream-badge-cluster">
          <div className="live-stream-pulse-badge">
            <span className="live-pulse-dot"></span>
            <span>LIVE VISUAL LEARNING AGENT STREAMING</span>
          </div>
          <span className="live-stream-topic-meta">
            Generating: <strong>{concept || subject}</strong> ({board} Cl {classLevel})
          </span>
        </div>
      </div>

      <div className="live-stream-progress-card">
        <div className="live-stream-progress-labels">
          <span className="live-stream-current-phase">
            <Sparkles size={14} style={{ color: '#38bdf8' }} />
            {stage === 1 && 'Stage 1/4: Decomposing Concept & Pedagogical Intent...'}
            {stage === 2 && 'Stage 2/4: Assembling Vector SVG Geometric Graphic...'}
            {stage === 3 && 'Stage 3/4: Structuring 4 Non-Empty Teacher Slides...'}
            {stage === 4 && 'Stage 4/4: Formatting Printable Study Worksheet...'}
          </span>
          <span className="live-stream-percent-txt">{progress}%</span>
        </div>
        <div className="live-stream-track">
          <div className="live-stream-fill" style={{ width: `${progress}%` }}></div>
        </div>
      </div>

      <div className="live-stream-stages-grid">
        <div className={`live-stage-card ${stage > 1 ? 'completed' : stage === 1 ? 'active' : 'pending'}`}>
          <div className="live-stage-header">
            <span className="live-stage-num">01. Intent</span>
            {stage > 1 ? <CheckCircle2 size={13} style={{ color: '#4ade80' }} /> : <Activity size={13} style={{ color: '#38bdf8' }} />}
          </div>
          <div className="live-stage-title">Socratic Reasoning</div>
          <div className="live-stage-desc">Identifies core physics/chemistry mechanism & learning goals.</div>
        </div>

        <div className={`live-stage-card ${stage > 2 ? 'completed' : stage === 2 ? 'active' : 'pending'}`}>
          <div className="live-stage-header">
            <span className="live-stage-num">02. Visuals</span>
            {stage > 2 ? <CheckCircle2 size={13} style={{ color: '#4ade80' }} /> : stage === 2 ? <Cpu size={13} style={{ color: '#38bdf8' }} /> : null}
          </div>
          <div className="live-stage-title">Vector SmartBoard</div>
          <div className="live-stage-desc">Renders native SVGs (Ray diagrams, circuits, reaction nodes).</div>
        </div>

        <div className={`live-stage-card ${stage > 3 ? 'completed' : stage === 3 ? 'active' : 'pending'}`}>
          <div className="live-stage-header">
            <span className="live-stage-num">03. Slides</span>
            {stage > 3 ? <CheckCircle2 size={13} style={{ color: '#4ade80' }} /> : stage === 3 ? <Presentation size={13} style={{ color: '#38bdf8' }} /> : null}
          </div>
          <div className="live-stage-title">4 Teacher Slides</div>
          <div className="live-stage-desc">Builds Hook, Mechanism, Formula Laws, and Examiner Pro-Tips.</div>
        </div>

        <div className={`live-stage-card ${stage === 4 ? 'active' : 'pending'}`}>
          <div className="live-stage-header">
            <span className="live-stage-num">04. Worksheet</span>
            {stage === 4 ? <FileDown size={13} style={{ color: '#fde047' }} /> : null}
          </div>
          <div className="live-stage-title">Printable PDF</div>
          <div className="live-stage-desc">Synthesizes high-yield study sheet & exam self-checks.</div>
        </div>
      </div>

      <div className="live-stream-terminal">
        <div className="live-terminal-bar">
          <span className="terminal-dot red"></span>
          <span className="terminal-dot yellow"></span>
          <span className="terminal-dot green"></span>
          <span style={{ marginLeft: '6px' }}>VidyAI Multi-Agent Live Reasoning Trace</span>
        </div>
        <div className="live-terminal-lines">
          {logs.map((l, i) => (
            <div key={i} className={`live-terminal-line ${l.includes('Finalizing') ? 'success' : l.includes('Crafting') ? 'info' : ''}`}>
              {l}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * Synthesizes a structured teacher explanation speech script for the SmartBoard
 */
function buildSmartboardTeacherSpeech(smartboardData, subject, classLevel, board, chapter) {
  const sentences = [];
  const title = smartboardData.title || chapter?.title || subject;
  sentences.push({
    section: 'Intro & Objectives',
    text: `Welcome students to our smartboard lesson on ${title} for ${board} Class ${classLevel} ${subject}.`
  });

  if (smartboardData.coreConcept) {
    const cleanConcept = smartboardData.coreConcept.replace(/[*#>`$]/g, '').trim();
    sentences.push({
      section: 'Core Concept',
      text: `Let's understand the core concept: ${cleanConcept}`
    });
  }

  if (smartboardData.realWorldAnalogy) {
    const cleanAnalogy = smartboardData.realWorldAnalogy.replace(/[*#>`$]/g, '').trim();
    sentences.push({
      section: 'Real-World Analogy',
      text: `To visualize this in everyday life: ${cleanAnalogy}`
    });
  }

  if (smartboardData.processSteps && smartboardData.processSteps.length > 0) {
    const stepTexts = smartboardData.processSteps
      .map((s, idx) => `Stage ${idx + 1}, ${s.title || s.label || s}: ${s.description || ''}`)
      .join('. Next, ');
    sentences.push({
      section: 'Visual Diagram Breakdown',
      text: `Looking at our smartboard flowchart on screen: ${stepTexts}.`
    });
  }

  if (smartboardData.formulas && smartboardData.formulas.length > 0) {
    smartboardData.formulas.forEach((f) => {
      const fTitle = f.name || f.title || 'Key Formula';
      const cleanEq = (f.latex || f.formula || '').replace(/[$\\]/g, ' ').trim();
      const cleanDesc = (f.variables || f.description || '').replace(/[*#>`$]/g, '').trim();
      sentences.push({
        section: 'Formula & Equation',
        text: `Notice this essential equation: ${fTitle}. The formula is ${cleanEq}. Here, ${cleanDesc}`
      });
    });
  }

  if (smartboardData.workedExample) {
    const cleanQ = (smartboardData.workedExample.problem || smartboardData.workedExample.question || '').replace(/[*#>`$]/g, '').trim();
    const cleanSol = (smartboardData.workedExample.solution || smartboardData.workedExample.steps || '').replace(/[*#>`$]/g, '').trim();
    if (cleanQ) {
      sentences.push({
        section: 'Worked Numerical Question',
        text: `Now let's solve a high-yield board question together. Question: ${cleanQ}.`
      });
    }
    if (cleanSol) {
      sentences.push({
        section: 'Step-by-Step Solution',
        text: `Solving step by step: ${cleanSol}`
      });
    }
  }

  if (smartboardData.examTip) {
    const cleanTip = smartboardData.examTip.replace(/[*#>`$]/g, '').trim();
    sentences.push({
      section: 'Board Exam Tip',
      text: `Here is a high-yield exam tip: ${cleanTip}`
    });
  }

  if (smartboardData.commonPitfall) {
    const cleanPitfall = smartboardData.commonPitfall.replace(/[*#>`$]/g, '').trim();
    sentences.push({
      section: 'Common Mistake to Avoid',
      text: `Avoid this common mistake in exams: ${cleanPitfall}`
    });
  }

  sentences.push({
    section: 'Lesson Wrap-up',
    text: `Great job! Review the chalkboard notes or switch to slides and practice quiz questions.`
  });

  return sentences;
}

/**
 * Synthesizes a teacher explanation speech script for a Slide
 */
function buildSlideTeacherSpeech(slide, slideIndex, totalSlides) {
  const sentences = [];
  sentences.push({
    section: `Slide ${slideIndex + 1} of ${totalSlides}`,
    text: `Slide ${slideIndex + 1}: ${slide.title}.`
  });

  if (slide.concept) {
    const clean = slide.concept.replace(/[*#>`$]/g, '').trim();
    sentences.push({
      section: 'Key Concept',
      text: clean
    });
  }

  if (slide.bullets && slide.bullets.length > 0) {
    slide.bullets.forEach((b) => {
      const cleanB = b.replace(/[*#>`$]/g, '').trim();
      sentences.push({
        section: 'Important Point',
        text: cleanB
      });
    });
  }

  if (slide.formulas && slide.formulas.length > 0) {
    slide.formulas.forEach((f) => {
      const cleanF = f.replace(/[$\\]/g, ' ').replace(/[*#>`$]/g, '').trim();
      sentences.push({
        section: 'Formula',
        text: `Formula: ${cleanF}`
      });
    });
  }

  if (slide.teacherNotes) {
    const cleanNotes = slide.teacherNotes.replace(/[*#>`$]/g, '').trim();
    sentences.push({
      section: 'Teacher Explanation',
      text: cleanNotes
    });
  }

  if (slide.takeaway) {
    const cleanTakeaway = slide.takeaway.replace(/[*#>`$]/g, '').trim();
    sentences.push({
      section: 'Exam Takeaway',
      text: `Key Takeaway: ${cleanTakeaway}`
    });
  }

  return sentences;
}

export default function InteractiveCanvasStudio({
  responseContent,
  plannerData = null,
  isPlanningVisual = false,
  chapter,
  subject = 'Science',
  classLevel = '10',
  board = 'CBSE',
  onClose,
  initialMode = 'smartboard',
  canvasWidthMode = 'normal',
  onSetCanvasWidthMode = null,
  onSelectTopic = null,
  selectedTopic = null,
  isStudioMaximized = false,
  onSwitchToChat = null,
  onOpenFullscreen = null,
  isStandaloneFullscreen = false
}) {
  const [activeTab, setActiveTab] = useState(initialMode); // 'smartboard' | 'slides' | 'pdf'
  const [slideIndex, setSlideIndex] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [chalkColor, setChalkColor] = useState('#38bdf8');
  const [isLaserPointerActive, setIsLaserPointerActive] = useState(false);
  const [pointerPos, setPointerPos] = useState({ x: 0, y: 0 });
  const [activeBoardSubTab, setActiveBoardSubTab] = useState('studio'); // 'studio' | 'visual' | 'formulas' | 'chalk'
  const studioRef = useRef(null);

  // AI Voice Teacher State
  const [isVoiceActive, setIsVoiceActive] = useState(false);
  const [isVoicePlaying, setIsVoicePlaying] = useState(false);
  const [isVoicePaused, setIsVoicePaused] = useState(false);
  const [currentSentenceIndex, setCurrentSentenceIndex] = useState(0);
  const [speechRate, setSpeechRate] = useState(1.0);
  const [narrationScript, setNarrationScript] = useState([]);

  // Cleanup speech on unmount or tab/slide change
  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, [activeTab, slideIndex]);

  const rawText = responseContent || `### VidyAI Concept Blueprint\n\nAsk any question, formula derivation, or click **Visual Learning** to generate interactive smartboard visuals, teacher slide decks, and printable worksheets!`;

  // Extract Subtopics List
  const subtopicsList = useMemo(() => {
    if (plannerData?.subtopics && plannerData.subtopics.length > 0) {
      return plannerData.subtopics;
    }
    if (chapter?.topics && chapter.topics.length > 0) {
      return chapter.topics;
    }
    return [
      `${chapter?.title || subject} Fundamentals`,
      `${chapter?.title || subject} Mechanism`,
      `${chapter?.title || subject} Formulas & Laws`,
      `${chapter?.title || subject} Applications`
    ];
  }, [plannerData, chapter, subject]);

  // Parse raw text dynamically
  const parsedDynamicData = useMemo(() => {
    return parseLLMResponseToSmartboard(rawText, subject, classLevel, board, chapter);
  }, [rawText, subject, classLevel, board, chapter]);

  // Combine parsed dynamic data with planner data
  const smartboardData = useMemo(() => {
    let combinedFormulas = parsedDynamicData.formulas || [];
    if (plannerData?.smartboard?.formulas && plannerData.smartboard.formulas.length > 0) {
      combinedFormulas = plannerData.smartboard.formulas.map((f) => ({
        equation: f.equation || (f.latex ? `$$${f.latex}$$` : f.formula ? `$$${f.formula}$$` : '$$F = m \\cdot a$$'),
        raw: f.latex || f.formula || f.equation || '',
        variables: f.variables || f.description || f.name || 'Governing syllabus formulation'
      }));
    }

    let combinedSteps = parsedDynamicData.processSteps || [];
    const rawSteps = plannerData?.smartboard?.visualNodes || plannerData?.smartboard?.processSteps;
    if (rawSteps && Array.isArray(rawSteps) && rawSteps.length > 0) {
      combinedSteps = rawSteps.map((s, idx) => ({
        step: s.step || idx + 1,
        title: typeof s === 'string' ? s : (s.title || s.name || `Stage ${idx + 1}`),
        description: typeof s === 'string' ? '' : (s.description || s.desc || 'Key stage in the mechanism.'),
        badge: s.badge || `Stage ${idx + 1}`
      }));
    }

    if (plannerData?.smartboard) {
      return {
        ...parsedDynamicData,
        ...plannerData.smartboard,
        title: plannerData.smartboard.title || parsedDynamicData.title || chapter?.title || subject,
        subtitle: plannerData.smartboard.subtitle || `${board} Class ${classLevel} • ${subject}`,
        formulas: combinedFormulas,
        processSteps: combinedSteps,
        chalkNotes: plannerData.smartboard.chalkNotes || parsedDynamicData.fullMarkdown || rawText
      };
    }
    return {
      ...parsedDynamicData,
      formulas: combinedFormulas,
      processSteps: combinedSteps,
      chalkNotes: rawText
    };
  }, [plannerData, parsedDynamicData, rawText, chapter, subject, board, classLevel]);

  // Synthesize Slides (Up to 12 slides adapted to topic depth)
  const slides = useMemo(() => {
    return synthesizeTeacherSlides(rawText, chapter?.title, subject, classLevel, plannerData?.slides, subtopicsList);
  }, [rawText, chapter, subject, classLevel, plannerData, subtopicsList]);

  const currentSlide = slides[slideIndex] || slides[0] || {
    id: 1,
    title: `${chapter?.title || subject} Concept Overview`,
    badge: 'Overview',
    teacherNotes: rawText,
    takeaway: 'Key concept takeaway'
  };

  const handleNextSlide = () => {
    if (slideIndex < slides.length - 1) {
      setSlideIndex((prev) => prev + 1);
    }
  };

  const handlePrevSlide = () => {
    if (slideIndex > 0) {
      setSlideIndex((prev) => prev - 1);
    }
  };

  // Keyboard navigation for presentation
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (activeTab === 'slides') {
        if (e.key === 'ArrowRight' || e.key === 'Space') {
          handleNextSlide();
        } else if (e.key === 'ArrowLeft') {
          handlePrevSlide();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, slideIndex, slides.length]);

  const handleCopyNote = (textToCopy = rawText) => {
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrintPDF = () => {
    window.print();
  };

  // Speak Sentence Function
  const speakSentenceAtIndex = (index, script, rate = speechRate) => {
    if (typeof window === 'undefined' || !window.speechSynthesis || !script || index >= script.length) {
      setIsVoicePlaying(false);
      setIsVoicePaused(false);
      return;
    }

    window.speechSynthesis.cancel();
    const item = script[index];
    const utterance = new SpeechSynthesisUtterance(item.text);
    utterance.rate = rate;

    // Pick best available English/Indian natural voice if present
    const voices = window.speechSynthesis.getVoices();
    const preferredVoice = voices.find(
      (v) =>
        v.lang.includes('en-IN') ||
        v.lang.includes('hi-IN') ||
        v.name.toLowerCase().includes('india') ||
        v.name.toLowerCase().includes('natural') ||
        v.lang.includes('en-US')
    );
    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }

    utterance.onstart = () => {
      setIsVoicePlaying(true);
      setIsVoicePaused(false);
      setCurrentSentenceIndex(index);
    };

    utterance.onend = () => {
      if (index + 1 < script.length) {
        setCurrentSentenceIndex(index + 1);
        speakSentenceAtIndex(index + 1, script, rate);
      } else {
        setIsVoicePlaying(false);
        setIsVoicePaused(false);
      }
    };

    utterance.onerror = (e) => {
      if (e.error !== 'canceled' && e.error !== 'interrupted') {
        console.warn('SpeechSynthesis error:', e);
      }
      setIsVoicePlaying(false);
      setIsVoicePaused(false);
    };

    window.speechSynthesis.speak(utterance);
  };

  const handleStartVoiceNarration = () => {
    if (typeof window === 'undefined' || !window.speechSynthesis) {
      alert('Speech synthesis is not supported on this browser.');
      return;
    }

    let script = [];
    if (activeTab === 'slides') {
      script = buildSlideTeacherSpeech(currentSlide, slideIndex, slides.length);
    } else {
      script = buildSmartboardTeacherSpeech(smartboardData, subject, classLevel, board, chapter);
    }

    setNarrationScript(script);
    setCurrentSentenceIndex(0);
    setIsVoiceActive(true);
    setIsVoicePlaying(true);
    setIsVoicePaused(false);
    speakSentenceAtIndex(0, script, speechRate);
  };

  const handlePauseVoiceNarration = () => {
    if (window.speechSynthesis) {
      window.speechSynthesis.pause();
      setIsVoicePaused(true);
      setIsVoicePlaying(false);
    }
  };

  const handleResumeVoiceNarration = () => {
    if (window.speechSynthesis) {
      window.speechSynthesis.resume();
      setIsVoicePaused(false);
      setIsVoicePlaying(true);
    }
  };

  const handleStopVoiceNarration = () => {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setIsVoicePlaying(false);
    setIsVoicePaused(false);
    setIsVoiceActive(false);
  };

  const handleToggleVoiceNarration = () => {
    if (isVoicePlaying) {
      handlePauseVoiceNarration();
    } else if (isVoicePaused) {
      handleResumeVoiceNarration();
    } else {
      handleStartVoiceNarration();
    }
  };

  const handleNextSentence = () => {
    if (currentSentenceIndex + 1 < narrationScript.length) {
      speakSentenceAtIndex(currentSentenceIndex + 1, narrationScript, speechRate);
    }
  };

  const handlePrevSentence = () => {
    if (currentSentenceIndex > 0) {
      speakSentenceAtIndex(currentSentenceIndex - 1, narrationScript, speechRate);
    }
  };

  const handleCycleSpeed = () => {
    const speeds = [0.85, 1.0, 1.25, 1.5];
    const currIdx = speeds.indexOf(speechRate);
    const nextSpeed = speeds[(currIdx + 1) % speeds.length];
    setSpeechRate(nextSpeed);
    if (isVoicePlaying && narrationScript.length > 0) {
      speakSentenceAtIndex(currentSentenceIndex, narrationScript, nextSpeed);
    }
  };

  const handleMouseMoveBoard = (e) => {
    if (!isLaserPointerActive) return;
    const rect = e.currentTarget.getBoundingClientRect();
    setPointerPos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    });
  };

  const currentSentenceItem = narrationScript[currentSentenceIndex] || null;

  return (
    <div
      ref={studioRef}
      className={`interactive-canvas-studio ${isFullscreen ? 'fullscreen-studio' : ''} theme-smartboard`}
    >
      {/* 1. TOP DOCK / MODE SELECTOR */}
      <div className="studio-top-bar">
        <div className="studio-mode-pills">
          {isStudioMaximized && onSwitchToChat && (
            <button
              type="button"
              onClick={onSwitchToChat}
              className="studio-pill-btn chat-return-btn"
              title="Return to Socratic Chat / Tutor View"
            >
              <MessageSquare size={13} className="shrink-0" />
              <span>Socratic Chat</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setActiveTab('smartboard')}
            className={`studio-pill-btn ${activeTab === 'smartboard' ? 'active' : ''}`}
          >
            <Tv size={14} className="shrink-0" />
            <span>SmartBoard Slate</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('slides')}
            className={`studio-pill-btn ${activeTab === 'slides' ? 'active' : ''}`}
          >
            <Presentation size={14} className="shrink-0" />
            <span>Smart Slides ({slides.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('pdf')}
            className={`studio-pill-btn ${activeTab === 'pdf' ? 'active' : ''}`}
          >
            <FileDown size={14} className="shrink-0" />
            <span>PDF Study Module</span>
          </button>

          {/* AI Voice Teacher Narration Trigger */}
          <button
            type="button"
            onClick={handleToggleVoiceNarration}
            className={`studio-pill-btn voice-narrate-btn ${isVoicePlaying ? 'speaking' : ''}`}
            title="AI Voice Teacher reads out and explains the smartboard/slides step by step"
          >
            {isVoicePlaying ? (
              <div className="voice-sound-waves">
                <span className="sound-bar" />
                <span className="sound-bar" />
                <span className="sound-bar" />
                <span className="sound-bar" />
              </div>
            ) : (
              <Mic size={13} className="shrink-0" />
            )}
            <span>{isVoicePlaying ? 'Explaining...' : isVoicePaused ? 'Resume Voice' : 'AI Voice Teacher'}</span>
          </button>
        </div>

        <div className="studio-header-actions">

          {/* Panel Width Mode Selector */}
          {onSetCanvasWidthMode && (
            <div className="studio-width-btn-group" title="Adjust Canvas Width">
              <button
                type="button"
                onClick={() => onSetCanvasWidthMode('normal')}
                className={`studio-width-btn ${canvasWidthMode === 'normal' ? 'active' : ''}`}
                title="Standard Canvas Width"
              >
                Normal
              </button>
              <button
                type="button"
                onClick={() => onSetCanvasWidthMode('split')}
                className={`studio-width-btn ${canvasWidthMode === 'split' ? 'active' : ''}`}
                title="50/50 Split View"
              >
                Split
              </button>
              <button
                type="button"
                onClick={() => onSetCanvasWidthMode('wide')}
                className={`studio-width-btn ${canvasWidthMode === 'wide' ? 'active' : ''}`}
                title="Wide 65% Sandbox"
              >
                Wide
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={handleToggleVoiceNarration}
            className={`studio-icon-btn ${isVoicePlaying ? 'speaking' : ''}`}
            title="Read Aloud with AI Voice Teacher"
          >
            <Volume2 size={14} />
          </button>

          <button
            type="button"
            onClick={() => handleCopyNote(rawText)}
            className="studio-icon-btn"
            title="Copy Note Content"
          >
            {copied ? <Check size={14} style={{ color: '#10b981' }} /> : <Copy size={14} />}
          </button>

          <button
            type="button"
            onClick={() => {
              if (onOpenFullscreen && !isStandaloneFullscreen) {
                onOpenFullscreen(responseContent, activeTab);
              } else {
                setIsFullscreen(!isFullscreen);
              }
            }}
            className="studio-icon-btn"
            title={
              isStandaloneFullscreen
                ? (isFullscreen ? 'Exit Fullscreen' : 'Fullscreen Canvas')
                : 'Open Board Screen Full in New Tab'
            }
          >
            {isStandaloneFullscreen && isFullscreen ? (
              <Minimize2 size={14} />
            ) : (
              <Maximize2 size={14} />
            )}
          </button>

          {!isStandaloneFullscreen && onOpenFullscreen && (
            <button
              type="button"
              onClick={() => onOpenFullscreen(responseContent, activeTab)}
              className="studio-icon-btn"
              title="Open in New Tab"
            >
              <ExternalLink size={14} />
            </button>
          )}

          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="studio-icon-btn"
              title="Close Canvas Studio"
              style={{ color: '#ef4444' }}
            >
              <X size={15} />
            </button>
          )}
        </div>
      </div>

      {/* Sub-Topic Quick Explorer Strip */}
      {subtopicsList && subtopicsList.length > 0 && (
        <div className="studio-subtopic-strip">
          <div className="subtopic-strip-label">
            <BookOpen size={12} className="shrink-0" />
            <span>Chapter Sub-Topics:</span>
          </div>
          <div className="subtopic-chips-scroll">
            {subtopicsList.map((top, tIdx) => (
              <button
                key={tIdx}
                type="button"
                onClick={() => {
                  if (onSelectTopic) onSelectTopic(top);
                  const matchIdx = slides.findIndex((s) => s.title.toLowerCase().includes(top.toLowerCase()));
                  if (matchIdx !== -1) setSlideIndex(matchIdx);
                }}
                className={`studio-subtopic-chip ${selectedTopic === top ? 'active' : ''}`}
                title={`Prepare classroom for: ${top}`}
              >
                <span>{tIdx + 1}. {top}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 2. MAIN CANVAS VIEWPORT */}
      <div className="studio-viewport">
        {/* LIVE STREAMING BUILDER STATE */}
        {isPlanningVisual ? (
          <LiveStreamingVisualBuilder
            concept={smartboardData.title}
            board={board}
            classLevel={classLevel}
            subject={subject}
          />
        ) : (
          <>
            {/* ---------------- A. REAL DYNAMIC VISUAL SMARTBOARD ---------------- */}
        {activeTab === 'smartboard' && (
          <div
            className="smartboard-container"
            onMouseMove={handleMouseMoveBoard}
          >
            {/* Board Frame & Tools Header */}
            <div className="smartboard-tool-shelf">
              <div className="smartboard-brand">
                <GraduationCap size={16} style={{ color: chalkColor }} />
                <span>eSkillVeda Dynamic SmartBoard</span>
                <span className="smartboard-board-tag">{board} Cl {classLevel}</span>
              </div>

              {/* Dynamic Smartboard Sub-Navigation */}
              <div className="smartboard-subnav">
                <button
                  type="button"
                  onClick={() => setActiveBoardSubTab('studio')}
                  className={`smartboard-subnav-btn ${activeBoardSubTab === 'studio' ? 'active' : ''}`}
                  title="Full Dynamic Studio with Visuals, Nodes & Math"
                >
                  <Workflow size={12} className="shrink-0" />
                  <span>Visual Studio</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveBoardSubTab('formulas')}
                  className={`smartboard-subnav-btn ${activeBoardSubTab === 'formulas' ? 'active' : ''}`}
                  title="Mathematical Formulas & Laws Shelf"
                >
                  <Zap size={12} className="shrink-0" />
                  <span>Formulas ({smartboardData.formulas?.length || 0})</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveBoardSubTab('chalk')}
                  className={`smartboard-subnav-btn ${activeBoardSubTab === 'chalk' ? 'active' : ''}`}
                  title="Full Structured Chalk Notes"
                >
                  <PenTool size={12} className="shrink-0" />
                  <span>Chalk Notes</span>
                </button>

                {/* AI Voice Teacher Trigger in SmartBoard Shelf */}
                <button
                  type="button"
                  onClick={handleToggleVoiceNarration}
                  className={`smartboard-subnav-btn ${isVoicePlaying ? 'active' : ''}`}
                  style={{
                    background: isVoicePlaying ? 'linear-gradient(135deg, #0284c7, #0c53a0)' : undefined,
                    color: isVoicePlaying ? '#ffffff' : undefined
                  }}
                  title="AI Voice Teacher reads out and explains the smartboard step by step"
                >
                  <Mic size={12} className="shrink-0" />
                  <span>{isVoicePlaying ? 'Explaining SmartBoard...' : 'AI Voice Teacher'}</span>
                </button>
              </div>

              {/* Chalk Colors & Laser */}
              <div className="smartboard-chalk-colors">
                <span className="chalk-label">Chalk:</span>
                {[
                  { color: '#38bdf8', label: 'Cyan' },
                  { color: '#fde047', label: 'Yellow' },
                  { color: '#4ade80', label: 'Green' },
                  { color: '#f43f5e', label: 'Coral' },
                  { color: '#ffffff', label: 'White' }
                ].map((c, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setChalkColor(c.color)}
                    className={`chalk-dot ${chalkColor === c.color ? 'active' : ''}`}
                    style={{ backgroundColor: c.color }}
                    title={`${c.label} Chalk`}
                  />
                ))}

                <button
                  type="button"
                  onClick={() => setIsLaserPointerActive(!isLaserPointerActive)}
                  className={`smartboard-tool-toggle ${isLaserPointerActive ? 'active' : ''}`}
                  title="Toggle Laser Pointer"
                >
                  <Pointer size={12} />
                  <span>Laser</span>
                </button>
              </div>
            </div>

            {/* Blackboard Slate Surface */}
            <div className="smartboard-slate">
              {isLaserPointerActive && (
                <div
                  className="laser-glow-dot"
                  style={{ left: `${pointerPos.x}px`, top: `${pointerPos.y}px` }}
                />
              )}

              {/* SmartBoard Dynamic Title Header & Stats */}
              <div className="smartboard-heading-block" style={{ borderLeftColor: chalkColor }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.4rem' }}>
                  <h3 className="smartboard-chapter-title">
                    {smartboardData.title}
                  </h3>
                  <span className="smartboard-badge-live">
                    <Sparkles size={12} />
                    <span>Dynamic Visual Learning</span>
                  </span>
                </div>
                <span className="smartboard-topic-subtitle">
                  {smartboardData.subtitle}
                </span>

                {/* Dynamic Content Stats Strip */}
                <div className="smartboard-stats-row">
                  {smartboardData.formulas?.length > 0 && (
                    <span className="smartboard-stat-pill">
                      <Zap size={11} style={{ color: '#fde047' }} />
                      <span>{smartboardData.formulas.length} Formulas & Laws</span>
                    </span>
                  )}
                  {smartboardData.processSteps?.length > 0 && (
                    <span className="smartboard-stat-pill">
                      <Layers size={11} style={{ color: '#38bdf8' }} />
                      <span>{smartboardData.processSteps.length} Mechanism Stages</span>
                    </span>
                  )}
                  {smartboardData.diagramBlocks?.length > 0 && (
                    <span className="smartboard-stat-pill">
                      <Workflow size={11} style={{ color: '#4ade80' }} />
                      <span>{smartboardData.diagramBlocks.length} Blueprint Diagrams</span>
                    </span>
                  )}
                  {smartboardData.callouts?.length > 0 && (
                    <span className="smartboard-stat-pill">
                      <Lightbulb size={11} style={{ color: '#fda4af' }} />
                      <span>{smartboardData.callouts.length} Key Takeaways</span>
                    </span>
                  )}
                </div>
              </div>

              {/* ================= VIEW 1: DYNAMIC ALL-IN-ONE VISUAL STUDIO ================= */}
              {activeBoardSubTab === 'studio' && (
                <div className="smartboard-visual-deck">
                  {/* Dynamic Interactive SVG Graphic */}
                  <div className="smartboard-svg-wrapper">
                    {renderDynamicConceptSVG(smartboardData.title, subject, chalkColor, smartboardData.processSteps)}
                  </div>

                  {/* Dynamic ASCII / Blueprint Code Block (if present in LLM response) */}
                  {smartboardData.diagramBlocks && smartboardData.diagramBlocks.length > 0 && (
                    <div className="smartboard-ascii-box">
                      <div style={{ fontSize: '0.7rem', fontWeight: 800, textTransform: 'uppercase', color: '#38bdf8', marginBottom: '0.35rem' }} className="inline-flex items-center gap-1.5">
                        <BarChart3 size={13} className="shrink-0 text-cyan-400" />
                        <span>Concept Flow Blueprint:</span>
                      </div>
                      {smartboardData.diagramBlocks[0]}
                    </div>
                  )}

                  {/* Dynamic Process Steps Grid (Grows adaptively with LLM content) */}
                  {smartboardData.processSteps && smartboardData.processSteps.length > 0 && (
                    <div>
                      <div style={{ fontSize: '0.78rem', fontWeight: 800, textTransform: 'uppercase', color: chalkColor, letterSpacing: '0.5px', marginBottom: '0.45rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                        <Workflow size={13} />
                        <span>Step-by-Step Concept Progression ({smartboardData.processSteps.length} Stages)</span>
                      </div>
                      <div className="smartboard-nodes-grid">
                        {smartboardData.processSteps.map((node, nIdx) => (
                          <div
                            key={nIdx}
                            className="smartboard-node-card"
                            style={{
                              borderTopColor: nIdx % 4 === 0 ? chalkColor : nIdx % 4 === 1 ? '#fde047' : nIdx % 4 === 2 ? '#4ade80' : '#f43f5e'
                            }}
                          >
                            <div className="smartboard-node-header">
                              <span className="smartboard-node-step">Stage {node.step || nIdx + 1}</span>
                              <span className="smartboard-node-badge">{node.badge || `Part ${nIdx + 1}`}</span>
                            </div>
                            <strong className="smartboard-node-title">{node.title}</strong>
                            <p className="smartboard-node-desc">{node.description}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Dynamic Mathematical Formulas Shelf */}
                  {smartboardData.formulas && smartboardData.formulas.length > 0 && (
                    <div className="smartboard-formula-shelf">
                      <div className="smartboard-formula-shelf-title">
                        <Zap size={14} style={{ color: '#fde047' }} />
                        <span>Core Mathematical Laws & Formulas ({smartboardData.formulas.length})</span>
                      </div>
                      <div className="smartboard-formulas-grid">
                        {smartboardData.formulas.map((f, fIdx) => (
                          <div key={fIdx} className="smartboard-formula-card">
                            <div className="smartboard-formula-math">
                              <GeminiMarkdownRenderer text={f.equation} />
                            </div>
                            <span className="smartboard-formula-desc">{f.variables}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Dynamic Callout Cards & Real-World Analogies */}
                  {smartboardData.callouts && smartboardData.callouts.length > 0 && (
                    <div className="smartboard-callouts-grid">
                      {smartboardData.callouts.map((c, cIdx) => (
                        <div key={cIdx} className={`smartboard-callout-card ${c.type}`}>
                          <Lightbulb size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
                          <div>
                            <strong style={{ display: 'block', fontSize: '0.78rem', textTransform: 'uppercase', marginBottom: '2px' }}>
                              {c.type === 'analogy' ? 'Visual Analogy' : c.type === 'warning' ? 'Common Exam Mistake' : c.type === 'exam' ? 'Examiner Pro-Tip' : 'Core Scientific Law'}
                            </strong>
                            <span style={{ fontSize: '0.82rem', lineHeight: 1.45 }}>{c.text}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Dynamic Formatted Markdown Body Section */}
                  <div className="smartboard-content-area" style={{ '--chalk-active': chalkColor, marginTop: '0.5rem' }}>
                    <div style={{ fontSize: '0.78rem', fontWeight: 800, textTransform: 'uppercase', color: '#94a3b8', letterSpacing: '0.5px', marginBottom: '0.45rem' }} className="inline-flex items-center gap-1.5">
                      <FileText size={13} className="shrink-0 text-amber-400" />
                      <span>Detailed Teacher Notes & KaTeX Formulations:</span>
                    </div>
                    <GeminiMarkdownRenderer text={smartboardData.chalkNotes || rawText} />
                  </div>
                </div>
              )}

              {/* ================= VIEW 2: FORMULAS ONLY SHELF ================= */}
              {activeBoardSubTab === 'formulas' && (
                <div className="smartboard-visual-deck">
                  <div className="smartboard-formula-shelf" style={{ background: 'transparent', border: 'none', padding: 0 }}>
                    <div className="smartboard-formulas-grid">
                      {smartboardData.formulas.map((f, fIdx) => (
                        <div key={fIdx} className="smartboard-formula-card" style={{ padding: '1rem' }}>
                          <div className="smartboard-formula-math" style={{ fontSize: '1.2rem', marginBottom: '0.4rem' }}>
                            <GeminiMarkdownRenderer text={f.equation} />
                          </div>
                          <span className="smartboard-formula-desc" style={{ fontSize: '0.8rem' }}>{f.variables}</span>
                          <button
                            type="button"
                            onClick={() => handleCopyNote(f.equation)}
                            className="studio-pill-btn"
                            style={{ alignSelf: 'flex-start', marginTop: '0.5rem', fontSize: '0.7rem' }}
                          >
                            <Copy size={11} />
                            <span>Copy Formula LaTeX</span>
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* ================= VIEW 3: CHALK NOTES ONLY ================= */}
              {activeBoardSubTab === 'chalk' && (
                <div className="smartboard-content-area" style={{ '--chalk-active': chalkColor }}>
                  <GeminiMarkdownRenderer text={smartboardData.chalkNotes || rawText} />
                </div>
              )}

              {/* Wooden Chalk Shelf Bottom */}
              <div className="smartboard-bottom-trough">
                <div className="chalk-stick" style={{ background: '#fde047' }} />
                <div className="chalk-stick" style={{ background: '#38bdf8' }} />
                <div className="chalk-stick" style={{ background: '#ffffff' }} />
                <div className="board-duster" />
                <span className="smartboard-instruction">
                  Move cursor to aim the laser pointer • Click AI Voice Teacher to listen and learn.
                </span>
              </div>
            </div>
          </div>
        )}

        {/* ---------------- B. TEACHER PRESENTATION SLIDES (4 COMPLETE SLIDES, ZERO EMPTY) ---------------- */}
        {activeTab === 'slides' && (
          <div className="slides-container">
            <div className="slide-card">
              <div className="slide-header">
                <div className="slide-badge-row">
                  <span className="slide-counter-badge">Slide {slideIndex + 1} of {slides.length}</span>
                  <span className="slide-topic-badge">{currentSlide.badge}</span>
                </div>
                <h2 className="slide-title">{currentSlide.title}</h2>
              </div>

              <div className="slide-body">
                {/* Visual Graphic Banner on Slide 2 */}
                {slideIndex === 1 && (
                  <div style={{ marginBottom: '1rem', background: '#0f172a', padding: '0.5rem', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)' }}>
                    {renderDynamicConceptSVG(smartboardData.title, subject, chalkColor, smartboardData.processSteps)}
                  </div>
                )}

                <GeminiMarkdownRenderer text={currentSlide.teacherNotes} />

                {/* Key Takeaway Pill */}
                {currentSlide.takeaway && (
                  <div className="slide-takeaway-box">
                    <CheckCircle2 size={16} style={{ color: '#10b981', flexShrink: 0 }} />
                    <div>
                      <strong style={{ color: '#10b981', fontSize: '0.78rem', textTransform: 'uppercase' }}>Key Syllabus Takeaway:</strong>
                      <div style={{ fontSize: '0.86rem', color: 'var(--stitch-text-main)', fontWeight: 600 }}>
                        {currentSlide.takeaway}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="slide-footer">
                <div className="slide-nav-controls">
                  <button
                    type="button"
                    onClick={handlePrevSlide}
                    disabled={slideIndex === 0}
                    className="slide-btn secondary"
                  >
                    <ChevronLeft size={16} />
                    <span>Previous Slide</span>
                  </button>

                  <div className="slide-dots-stepper">
                    {slides.map((_, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setSlideIndex(idx)}
                        className={`slide-step-dot ${slideIndex === idx ? 'active' : ''}`}
                        title={`Slide ${idx + 1}`}
                      >
                        {idx + 1}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={handleToggleVoiceNarration}
                    className={`slide-btn ${isVoicePlaying ? 'primary' : 'secondary'}`}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
                    title="AI Teacher explains this slide"
                  >
                    <Volume2 size={15} />
                    <span>{isVoicePlaying ? 'Pause Voice' : 'Explain Slide'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleNextSlide}
                    disabled={slideIndex === slides.length - 1}
                    className="slide-btn primary"
                  >
                    <span>Next Slide</span>
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ---------------- C. PDF WORKSHEET & STUDY SHEET ---------------- */}
        {activeTab === 'pdf' && (
          <div className="pdf-view-container">
            <div className="pdf-toolbar">
              <div className="pdf-info-text">
                <FileDown size={15} style={{ color: '#0284c7' }} />
                <span>Curriculum Revision Handout & Study Worksheet</span>
              </div>
              <button
                type="button"
                onClick={handlePrintPDF}
                className="pdf-print-action-btn"
              >
                <Printer size={15} />
                <span>Print / Save as PDF</span>
              </button>
            </div>

            {/* Printable Paper Sheet */}
            <div className="pdf-page-sheet printable-area">
              <div className="pdf-sheet-header">
                <div className="pdf-brand-row">
                  <div>
                    <h2 className="pdf-school-name">eSkillVeda AI Smart Classroom</h2>
                    <p className="pdf-curriculum-meta">{board} • Class {classLevel} • {subject}</p>
                  </div>
                  <div className="pdf-verified-badge">
                    <Check size={13} />
                    <span>NEP 2020 Aligned</span>
                  </div>
                </div>

                <div className="pdf-student-details-grid">
                  <div className="pdf-field-row">
                    <span className="pdf-label">Topic:</span>
                    <span className="pdf-value">{chapter?.title || subject}</span>
                  </div>
                  <div className="pdf-field-row">
                    <span className="pdf-label">Student Name:</span>
                    <span className="pdf-line-fill">_______________________</span>
                  </div>
                  <div className="pdf-field-row">
                    <span className="pdf-label">Date:</span>
                    <span className="pdf-value">{new Date().toLocaleDateString()}</span>
                  </div>
                  <div className="pdf-field-row">
                    <span className="pdf-label">Score / Remarks:</span>
                    <span className="pdf-line-fill">______ / 100</span>
                  </div>
                </div>
              </div>

              {/* Handout Body */}
              <div className="pdf-sheet-body">
                <GeminiMarkdownRenderer text={plannerData?.pdfHandout?.summary || rawText} />
              </div>

              {/* Handout Footer */}
              <div className="pdf-sheet-footer">
                <span>eSkillVeda AI Learning Platform • Empowering Northeast Schools through AI Education</span>
                <span>Page 1 of 1</span>
              </div>
            </div>
          </div>
        )}
          </>
        )}

        {/* ================= FLOATING AI VOICE TEACHER CONTROLLER & SUBTITLE DOCK ================= */}
        {isVoiceActive && (
          <div className="studio-voice-player-dock" role="region" aria-label="AI Voice Teacher Narration">
            <div className="voice-dock-main-row">
              <div className="voice-teacher-info">
                <div className="voice-avatar-badge">
                  <GraduationCap size={17} />
                </div>

                <div className="voice-meta-text">
                  <div className="voice-section-tag">
                    <span>AI Voice Teacher</span>
                    <span>•</span>
                    <span>{currentSentenceItem?.section || 'Lesson Walkthrough'}</span>
                    {narrationScript.length > 0 && (
                      <span style={{ color: '#94a3b8', fontWeight: 600 }}>
                        ({currentSentenceIndex + 1}/{narrationScript.length})
                      </span>
                    )}
                  </div>
                  <div className="voice-subtitle-text" title={currentSentenceItem?.text || ''}>
                    {currentSentenceItem?.text || 'Initializing AI Teacher narration...'}
                  </div>
                </div>
              </div>

              <div className="voice-controls-cluster">
                <button
                  type="button"
                  onClick={handlePrevSentence}
                  disabled={currentSentenceIndex === 0}
                  className="voice-ctrl-btn"
                  title="Previous Sentence"
                >
                  <ChevronLeft size={16} />
                </button>

                <button
                  type="button"
                  onClick={handleToggleVoiceNarration}
                  className="voice-ctrl-btn primary-play"
                  title={isVoicePlaying ? 'Pause Voice' : 'Play Voice'}
                >
                  {isVoicePlaying ? <Pause size={16} /> : <Play size={16} style={{ marginLeft: '2px' }} />}
                </button>

                <button
                  type="button"
                  onClick={handleNextSentence}
                  disabled={currentSentenceIndex >= narrationScript.length - 1}
                  className="voice-ctrl-btn"
                  title="Next Sentence"
                >
                  <ChevronRight size={16} />
                </button>

                <button
                  type="button"
                  onClick={handleCycleSpeed}
                  className="voice-rate-btn"
                  title="Change Playback Speed"
                >
                  {speechRate}x
                </button>

                <button
                  type="button"
                  onClick={handleStopVoiceNarration}
                  className="voice-ctrl-btn"
                  title="Stop & Close Narration"
                  style={{ color: '#f87171' }}
                >
                  <Square size={13} />
                </button>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="voice-progress-track">
              <div
                className="voice-progress-fill"
                style={{
                  width: `${narrationScript.length > 0 ? ((currentSentenceIndex + 1) / narrationScript.length) * 100 : 0}%`
                }}
              />
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
