import React, { useEffect, useRef, useState } from 'react';
import mermaid from 'mermaid';

// Initialize mermaid once
try {
  mermaid.initialize({
    startOnLoad: false,
    theme: 'dark',
    securityLevel: 'loose',
    fontFamily: 'Inter, system-ui, sans-serif',
    themeVariables: {
      primaryColor: '#0c53a0',
      primaryTextColor: '#ffffff',
      primaryBorderColor: '#38bdf8',
      lineColor: '#38bdf8',
      secondaryColor: '#10b981',
      tertiaryColor: '#1e293b'
    }
  });
} catch (e) {
  console.warn('[Mermaid] Initialization warning:', e);
}

export const MermaidDiagram = ({ chart, id = 'mermaid-chart' }) => {
  const containerRef = useRef(null);
  const [svgContent, setSvgContent] = useState('');
  const [renderError, setRenderError] = useState(false);

  useEffect(() => {
    if (!chart || !chart.trim()) return;

    let isMounted = true;
    const uniqueId = `mermaid_${Math.random().toString(36).substring(2, 9)}`;

    const renderChart = async () => {
      try {
        setRenderError(false);
        // Clean up markdown ticks if present
        let cleanChart = chart.trim();
        if (cleanChart.startsWith('```mermaid')) {
          cleanChart = cleanChart.replace(/^```mermaid\n?/, '').replace(/```$/, '').trim();
        } else if (cleanChart.startsWith('```')) {
          cleanChart = cleanChart.replace(/^```[a-z]*\n?/, '').replace(/```$/, '').trim();
        }

        const { svg } = await mermaid.render(uniqueId, cleanChart);
        if (isMounted) {
          setSvgContent(svg);
        }
      } catch (err) {
        console.warn('[Mermaid] Diagram render error:', err);
        if (isMounted) {
          setRenderError(true);
        }
      }
    };

    renderChart();

    return () => {
      isMounted = false;
    };
  }, [chart]);

  if (renderError) {
    // Elegant fallback: formatted flowchart / architecture card
    return (
      <div style={{
        margin: '1rem 0',
        padding: '1.25rem',
        borderRadius: '12px',
        background: 'rgba(12, 83, 160, 0.08)',
        border: '1px solid rgba(56, 189, 248, 0.3)',
        fontSize: '0.85rem'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', color: '#38bdf8', fontWeight: '700' }}>
          <span>📊 Visual Architecture & Workflow</span>
        </div>
        <pre style={{ margin: 0, padding: '0.75rem', background: '#090d16', color: '#e2e8f0', borderRadius: '8px', overflowX: 'auto', fontSize: '0.8rem' }}>
          {chart}
        </pre>
      </div>
    );
  }

  if (!svgContent) {
    return (
      <div style={{ padding: '1rem', textAlign: 'center', color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>
        Rendering diagram...
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      style={{
        margin: '1.25rem 0',
        padding: '1.25rem',
        background: 'var(--color-bg-canvas)',
        border: '1px solid var(--color-border-subtle)',
        borderRadius: '14px',
        overflowX: 'auto',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        boxShadow: 'var(--shadow-sm)'
      }}
    >
      <div style={{ alignSelf: 'flex-start', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem', color: '#0c53a0', fontSize: '0.75rem', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
        <span>✨ Visual Knowledge Diagram</span>
      </div>
      <div
        style={{ width: '100%', display: 'flex', justifyContent: 'center' }}
        dangerouslySetInnerHTML={{ __html: svgContent }}
      />
    </div>
  );
};

export default MermaidDiagram;
