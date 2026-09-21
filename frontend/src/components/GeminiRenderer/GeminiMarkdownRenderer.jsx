import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import 'katex/dist/katex.min.css';
import {
  Copy,
  Check,
  Code2,
  Lightbulb,
  Zap,
  AlertTriangle,
  Info,
  Layers,
  Sparkles,
  Eye,
  Workflow,
  Cpu
} from 'lucide-react';
import './GeminiMarkdownRenderer.css';

/**
 * Helper to preprocess raw markdown for enhanced math and visual learning diagram compatibility
 */
function preprocessMarkdown(content) {
  if (!content || typeof content !== 'string') return '';

  let text = content;

  // 1. Convert LaTeX \[ ... \] to $$ ... $$ (block math)
  text = text.replace(/\\\[([\s\S]*?)\\\]/g, (_, math) => `$$\n${math.trim()}\n$$`);

  // 2. Convert LaTeX \( ... \) to $ ... $ (inline math)
  text = text.replace(/\\\(([\s\S]*?)\\\)/g, (_, math) => `$${math.trim()}$`);

  // 3. Normalize single dollar math wrapped around formula-like expressions if needed
  // (remark-math natively handles $math$ and $$math$$)

  return text;
}

/**
 * Visual Diagram / Box Diagram Viewer
 */
function VisualDiagramCard({ code, lang }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="gemini-visual-card">
      <div className="gemini-visual-header">
        <div className="gemini-visual-badge">
          <Workflow size={14} className="gemini-visual-icon" />
          <span>Visual Flow & Concept Diagram</span>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="gemini-code-copy-btn"
          title="Copy Diagram"
        >
          {copied ? <Check size={13} style={{ color: '#10b981' }} /> : <Copy size={13} />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <div className="gemini-visual-body">
        <pre className="gemini-ascii-canvas">{code}</pre>
      </div>
      <div className="gemini-visual-footer">
        <Eye size={12} />
        <span>Designed for Visual Learners • Concept Structure & Flow</span>
      </div>
    </div>
  );
}

/**
 * Standard Code Block with Copy & Syntax Header
 */
function CodeBlock({ language, code }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="gemini-code-block">
      <div className="gemini-code-header">
        <div className="gemini-code-lang">
          <Code2 size={13} />
          <span>{language || 'code'}</span>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="gemini-code-copy-btn"
          title="Copy Code"
        >
          {copied ? <Check size={13} style={{ color: '#10b981' }} /> : <Copy size={13} />}
          <span>{copied ? 'Copied' : 'Copy Code'}</span>
        </button>
      </div>
      <div className="gemini-code-body">
        <pre>
          <code>{code}</code>
        </pre>
      </div>
    </div>
  );
}

/**
 * Callout / Blockquote with Visual Icon
 */
function CalloutBlockquote({ children }) {
  // Check if text content contains indicator icons or GitHub alerts
  const textContent = React.Children.toArray(children)
    .map((c) => (typeof c === 'string' ? c : c?.props?.children || ''))
    .join('');

  let calloutType = 'info';
  let Icon = Info;
  let title = 'Key Takeaway';

  if (/\[!TIP\]|💡|Tip|intuition|Visual/i.test(textContent)) {
    calloutType = 'tip';
    Icon = Lightbulb;
    title = 'Visual Intuition & Tip';
  } else if (/\[!WARNING\]|\[!CAUTION\]|⚠️|Caution|Mistake|Alert/i.test(textContent)) {
    calloutType = 'warning';
    Icon = AlertTriangle;
    title = 'Important / Exam Note';
  } else if (/\[!FORMULA\]|⚡|Formula|Law|Derivation/i.test(textContent)) {
    calloutType = 'formula';
    Icon = Zap;
    title = 'Formula & Law';
  } else if (/\[!NOTE\]|📌|Note|Remember/i.test(textContent)) {
    calloutType = 'note';
    Icon = Layers;
    title = 'Core Concept Note';
  }

  return (
    <div className={`gemini-callout gemini-callout-${calloutType}`}>
      <div className="gemini-callout-header">
        <Icon size={15} className="gemini-callout-icon" />
        <span className="gemini-callout-title">{title}</span>
      </div>
      <div className="gemini-callout-content">{children}</div>
    </div>
  );
}

/**
 * Premier Gemini Markdown & Math & Visual Learning Renderer
 */
export default function GeminiMarkdownRenderer({ text, className = '' }) {
  if (!text) return null;

  const processedText = preprocessMarkdown(text);

  return (
    <div className={`gemini-markdown-container ${className}`}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex]}
        components={{
          // Code & Visual Diagrams
          code({ node, inline, className: codeClass, children, ...props }) {
            const match = /language-(\w+)/.exec(codeClass || '');
            const lang = match ? match[1].toLowerCase() : '';
            const codeString = String(children).replace(/\n$/, '');

            if (inline) {
              return (
                <code className="gemini-inline-code" {...props}>
                  {children}
                </code>
              );
            }

            // Visual diagram languages or box-drawing blocks
            if (['diagram', 'flowchart', 'mermaid', 'ascii', 'mindmap', 'visual'].includes(lang)) {
              return <VisualDiagramCard code={codeString} lang={lang} />;
            }

            // Check if content looks like ASCII flowchart or Box diagram even without explicit tag
            if (!lang && (codeString.includes('──▶') || codeString.includes('┌──') || codeString.includes('+--') || codeString.includes('|-->') || codeString.includes('-->'))) {
              return <VisualDiagramCard code={codeString} lang="diagram" />;
            }

            return <CodeBlock language={lang} code={codeString} />;
          },

          // Callout / Blockquotes
          blockquote({ children }) {
            return <CalloutBlockquote>{children}</CalloutBlockquote>;
          },

          // Tables
          table({ children }) {
            return (
              <div className="gemini-table-wrapper">
                <table className="gemini-markdown-table">{children}</table>
              </div>
            );
          },

          // Headings with visual anchors
          h1({ children }) {
            return <h1 className="gemini-h1">{children}</h1>;
          },
          h2({ children }) {
            return (
              <h2 className="gemini-h2">
                <span className="gemini-h-accent">#</span>
                {children}
              </h2>
            );
          },
          h3({ children }) {
            return (
              <h3 className="gemini-h3">
                <span className="gemini-h-accent">##</span>
                {children}
              </h3>
            );
          },

          // Lists & Step Cards
          ol({ children }) {
            return <ol className="gemini-ol">{children}</ol>;
          },
          ul({ children }) {
            return <ul className="gemini-ul">{children}</ul>;
          },
          li({ children }) {
            return <li className="gemini-li">{children}</li>;
          },

          // Strong / Bold concept highlights
          strong({ children }) {
            return <strong className="gemini-bold-concept">{children}</strong>;
          },

          // Emphasis
          em({ children }) {
            return <em className="gemini-em">{children}</em>;
          },

          // Paragraphs
          p({ children }) {
            return <p className="gemini-p">{children}</p>;
          }
        }}
      >
        {processedText}
      </ReactMarkdown>
    </div>
  );
}
