import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  FileText, 
  Search, 
  MessageSquareCode, 
  Sparkles, 
  ArrowRight, 
  Bot, 
  Send, 
  BookOpen, 
  Lightbulb, 
  CheckCircle2, 
  ExternalLink 
} from 'lucide-react';
import toast from 'react-hot-toast';

const StudentAITools = () => {
  const navigate = useNavigate();

  // Active Interactive Tool Modal: 'research' | 'qa' | null
  const [activeModal, setActiveModal] = useState(null);

  // Research Assistant State
  const [researchQuery, setResearchQuery] = useState('');
  const [researchResult, setResearchResult] = useState(null);
  const [isResearching, setIsResearching] = useState(false);

  // Course QA Agent State
  const [qaMessages, setQaMessages] = useState([
    { role: 'assistant', content: 'Hello! I am your eSkillVeda Course QA Agent. Ask me anything about your syllabus, Python, LLMs, React, System Design or assignments!' }
  ]);
  const [qaInput, setQaInput] = useState('');
  const [isQaThinking, setIsQaThinking] = useState(false);

  // Handle Research Assistant Submission
  const handleResearchSubmit = (e) => {
    e.preventDefault();
    if (!researchQuery.trim()) return;
    setIsResearching(true);
    setResearchResult(null);

    setTimeout(() => {
      setResearchResult({
        topic: researchQuery,
        executiveSummary: `Retrieval-Augmented Generation (RAG) and Agentic Workflows represent the pinnacle of modern AI engineering in 2026. By combining dense vector indexing with recursive tool calling, systems achieve 94% higher factual accuracy over standalone LLMs.`,
        keyTakeaways: [
          "Hybrid Retrieval (Dense Vectors + BM25 Sparse Search) yields optimal recall for domain documentation.",
          "Self-reflective agent loops (CRAG - Corrective RAG) dynamically grade retrieved documents before generation.",
          "FastAPI with async streaming and Redis semantic caching reduces P99 latency to < 200ms."
        ],
        codeSnippet: `# Production RAG Query Pipeline with LangChain\nfrom langchain_community.vectorstores import Chroma\nfrom langchain_openai import OpenAIEmbeddings, ChatOpenAI\n\nvectorstore = Chroma(persist_directory="./db", embedding_function=OpenAIEmbeddings())\nretriever = vectorstore.as_retriever(search_kwargs={"k": 5})\n\nllm = ChatOpenAI(model="gpt-4o", temperature=0.1)\n# Query execution with automated context injection`,
        recommendedCourses: ["Generative AI & LLM Engineering", "Distributed Systems & System Design"]
      });
      setIsResearching(false);
      toast.success('Research synthesis completed!');
    }, 1200);
  };

  // Handle QA Agent Submission
  const handleQaSubmit = (e) => {
    e.preventDefault();
    if (!qaInput.trim()) return;

    const userMsg = { role: 'user', content: qaInput };
    setQaMessages((prev) => [...prev, userMsg]);
    setQaInput('');
    setIsQaThinking(true);

    setTimeout(() => {
      let botResponse = "Great question! In microservice architectures, an API Gateway provides centralized routing, rate limiting, and JWT validation. In eSkillVeda, requests pass through gateway.py to reach student_service or mentor_service with sub-10ms overhead.";
      if (userMsg.content.toLowerCase().includes('rag') || userMsg.content.toLowerCase().includes('vector')) {
        botResponse = "RAG works by chunking documents (e.g. 500 tokens with 50 token overlap), embedding them via a neural model into a vector database (like Pinecone/Chroma), and performing cosine similarity search to retrieve relevant context when a user asks a query.";
      } else if (userMsg.content.toLowerCase().includes('react') || userMsg.content.toLowerCase().includes('hook')) {
        botResponse = "React 19 introduces Actions and 'use' hook transitions, allowing asynchronous state handling without excessive useEffect boilerplate.";
      }

      setQaMessages((prev) => [...prev, { role: 'assistant', content: botResponse }]);
      setIsQaThinking(false);
    }, 1000);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* 3 Main AI Tool Cards Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
        
        {/* 1. Resume Builder */}
        <div 
          style={{ background: '#0f1624', border: '1px solid rgba(59, 130, 246, 0.25)', borderRadius: '16px', padding: '1.75rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', transition: 'all 0.3s ease', boxShadow: '0 10px 30px rgba(0,0,0,0.3)' }}
          className="hover:border-yellow-400"
        >
          <div>
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(251, 176, 59, 0.15)', border: '1px solid #fbb03b', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fbb03b', marginBottom: '1.25rem' }}>
              <FileText size={24} />
            </div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: '800', color: '#fff', marginBottom: '0.5rem' }}>
              AI Resume Builder
            </h3>
            <p style={{ fontSize: '0.9rem', color: '#94a3b8', lineHeight: '1.6', marginBottom: '1.5rem' }}>
              Build ATS-friendly, professional resumes with automated AI bullet-point rewrites, keyword optimization, and multiple modern layout templates.
            </p>
          </div>

          <button 
            onClick={() => navigate('/resume-homepage')}
            style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem 1.25rem', background: 'linear-gradient(135deg, #0c53a0, #1e40af)', color: '#fff', border: '1px solid rgba(59, 130, 246, 0.4)', borderRadius: '8px', fontWeight: '700', fontSize: '0.9rem', cursor: 'pointer' }}
          >
            <span>Launch Resume Studio</span>
            <ArrowRight size={18} />
          </button>
        </div>

        {/* 2. Research Assistant */}
        <div 
          style={{ background: '#0f1624', border: '1px solid rgba(59, 130, 246, 0.25)', borderRadius: '16px', padding: '1.75rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', boxShadow: '0 10px 30px rgba(0,0,0,0.3)' }}
        >
          <div>
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(59, 130, 246, 0.15)', border: '1px solid #3b82f6', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#60a5fa', marginBottom: '1.25rem' }}>
              <Search size={24} />
            </div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: '800', color: '#fff', marginBottom: '0.5rem' }}>
              AI Research Assistant
            </h3>
            <p style={{ fontSize: '0.9rem', color: '#94a3b8', lineHeight: '1.6', marginBottom: '1.5rem' }}>
              Synthesize complex technical research papers, algorithms, and deep dive into architectures with structured takeaways and code examples.
            </p>
          </div>

          <button 
            onClick={() => setActiveModal('research')}
            style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem 1.25rem', background: 'rgba(59, 130, 246, 0.2)', color: '#93c5fd', border: '1px solid #3b82f6', borderRadius: '8px', fontWeight: '700', fontSize: '0.9rem', cursor: 'pointer' }}
          >
            <span>Open Research Assistant</span>
            <Sparkles size={18} />
          </button>
        </div>

        {/* 3. Course QA Agent */}
        <div 
          style={{ background: '#0f1624', border: '1px solid rgba(59, 130, 246, 0.25)', borderRadius: '16px', padding: '1.75rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', boxShadow: '0 10px 30px rgba(0,0,0,0.3)' }}
        >
          <div>
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(34, 197, 94, 0.15)', border: '1px solid #22c55e', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#4ade80', marginBottom: '1.25rem' }}>
              <MessageSquareCode size={24} />
            </div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: '800', color: '#fff', marginBottom: '0.5rem' }}>
              Course QA Agent
            </h3>
            <p style={{ fontSize: '0.9rem', color: '#94a3b8', lineHeight: '1.6', marginBottom: '1.5rem' }}>
              Instant 24/7 technical tutoring. Ask questions about lectures, debug assignments, and receive code explanations with step-by-step guidance.
            </p>
          </div>

          <button 
            onClick={() => setActiveModal('qa')}
            style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem 1.25rem', background: 'rgba(34, 197, 94, 0.2)', color: '#86efac', border: '1px solid #22c55e', borderRadius: '8px', fontWeight: '700', fontSize: '0.9rem', cursor: 'pointer' }}
          >
            <span>Launch QA Tutor Chat</span>
            <Bot size={18} />
          </button>
        </div>

      </div>

      {/* RESEARCH ASSISTANT MODAL / INTERACTION */}
      {activeModal === 'research' && (
        <div style={{ background: '#0b1120', border: '1px solid rgba(59, 130, 246, 0.4)', borderRadius: '16px', padding: '2rem', boxShadow: '0 20px 50px rgba(0,0,0,0.6)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h3 style={{ fontSize: '1.3rem', fontWeight: '800', color: '#fff', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <Search size={22} color="#60a5fa" />
              AI Research Assistant
            </h3>
            <button onClick={() => setActiveModal(null)} style={{ background: 'none', border: 'none', color: '#94a3b8', fontSize: '1.5rem', cursor: 'pointer' }}>×</button>
          </div>

          <form onSubmit={handleResearchSubmit} style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem' }}>
            <input 
              type="text" 
              placeholder="e.g. Compare LangChain vs LlamaIndex for enterprise RAG or System Design for YouTube..."
              value={researchQuery}
              onChange={(e) => setResearchQuery(e.target.value)}
              style={{ flex: 1, background: 'rgba(8, 11, 18, 0.8)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '8px', padding: '0.85rem 1.25rem', color: '#fff', fontSize: '0.95rem' }}
            />
            <button 
              type="submit" 
              disabled={isResearching}
              style={{ padding: '0.85rem 1.75rem', background: 'linear-gradient(135deg, #0c53a0, #3b82f6)', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: '700', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
            >
              <Sparkles size={16} />
              {isResearching ? 'Analyzing...' : 'Synthesize Topic'}
            </button>
          </form>

          {researchResult && (
            <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '12px', padding: '1.5rem' }}>
              <h4 style={{ color: '#fbb03b', fontSize: '1.1rem', fontWeight: '700', marginBottom: '0.75rem' }}>
                Executive Synthesis: {researchResult.topic}
              </h4>
              <p style={{ color: '#cbd5e1', lineHeight: '1.6', marginBottom: '1.25rem' }}>{researchResult.executiveSummary}</p>

              <h5 style={{ color: '#93c5fd', fontSize: '0.95rem', fontWeight: '700', marginBottom: '0.5rem' }}>Key Architectural Takeaways:</h5>
              <ul style={{ paddingLeft: '1.25rem', color: '#e2e8f0', lineHeight: '1.7', marginBottom: '1.25rem' }}>
                {researchResult.keyTakeaways.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>

              <h5 style={{ color: '#93c5fd', fontSize: '0.95rem', fontWeight: '700', marginBottom: '0.5rem' }}>Code Implementation Pattern:</h5>
              <pre style={{ background: '#080b12', padding: '1rem', borderRadius: '8px', color: '#a5f3fc', fontSize: '0.85rem', overflowX: 'auto', border: '1px solid rgba(255,255,255,0.1)' }}>
                {researchResult.codeSnippet}
              </pre>
            </div>
          )}
        </div>
      )}

      {/* COURSE QA AGENT MODAL / INTERACTION */}
      {activeModal === 'qa' && (
        <div style={{ background: '#0b1120', border: '1px solid rgba(34, 197, 94, 0.4)', borderRadius: '16px', padding: '2rem', boxShadow: '0 20px 50px rgba(0,0,0,0.6)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h3 style={{ fontSize: '1.3rem', fontWeight: '800', color: '#fff', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <Bot size={22} color="#4ade80" />
              Course QA Tutor Agent
            </h3>
            <button onClick={() => setActiveModal(null)} style={{ background: 'none', border: 'none', color: '#94a3b8', fontSize: '1.5rem', cursor: 'pointer' }}>×</button>
          </div>

          <div style={{ height: '320px', overflowY: 'auto', background: 'rgba(8, 11, 18, 0.8)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '12px', padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '1rem' }}>
            {qaMessages.map((msg, index) => (
              <div 
                key={index}
                style={{
                  alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
                  maxWidth: '80%',
                  background: msg.role === 'user' ? '#0c53a0' : 'rgba(255,255,255,0.06)',
                  color: '#fff',
                  padding: '0.75rem 1rem',
                  borderRadius: msg.role === 'user' ? '12px 12px 2px 12px' : '12px 12px 12px 2px',
                  fontSize: '0.9rem',
                  lineHeight: '1.5',
                  border: msg.role === 'user' ? 'none' : '1px solid rgba(255,255,255,0.1)'
                }}
              >
                {msg.content}
              </div>
            ))}
            {isQaThinking && (
              <div style={{ color: '#4ade80', fontSize: '0.85rem', fontStyle: 'italic' }}>Course QA Agent is typing...</div>
            )}
          </div>

          <form onSubmit={handleQaSubmit} style={{ display: 'flex', gap: '0.75rem' }}>
            <input 
              type="text" 
              placeholder="Ask a technical question about your courses..."
              value={qaInput}
              onChange={(e) => setQaInput(e.target.value)}
              style={{ flex: 1, background: 'rgba(8, 11, 18, 0.8)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '8px', padding: '0.85rem 1.25rem', color: '#fff', fontSize: '0.95rem' }}
            />
            <button 
              type="submit" 
              style={{ padding: '0.85rem 1.5rem', background: '#22c55e', color: '#080b12', border: 'none', borderRadius: '8px', fontWeight: '800', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.4rem' }}
            >
              <Send size={16} /> Send
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default StudentAITools;
