import React, { useMemo, useState, useCallback, useEffect } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  MarkerType,
  Position,
  Handle,
  BackgroundVariant,
  Panel
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import dagre from '@dagrejs/dagre';
import {
  Database,
  Cpu,
  ShieldCheck,
  Server,
  Globe,
  Sparkles,
  Maximize2,
  Minimize2,
  Code2,
  Zap,
  GitBranch,
  Copy,
  Check,
  Layers,
  ArrowRightLeft,
  RotateCcw,
  Workflow
} from 'lucide-react';
import toast from 'react-hot-toast';

// Architectural categories and color tokens
const CATEGORY_STYLES = {
  database: {
    bg: 'bg-emerald-500/10 dark:bg-emerald-500/15',
    border: 'border-emerald-500/35 hover:border-emerald-500',
    iconBg: 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400',
    badge: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
    tag: 'Database / Storage',
    icon: Database
  },
  security: {
    bg: 'bg-amber-500/10 dark:bg-amber-500/15',
    border: 'border-amber-500/35 hover:border-amber-500',
    iconBg: 'bg-amber-500/20 text-amber-600 dark:text-amber-400',
    badge: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
    tag: 'Security & Auth',
    icon: ShieldCheck
  },
  service: {
    bg: 'bg-indigo-500/10 dark:bg-indigo-500/15',
    border: 'border-indigo-500/35 hover:border-indigo-500',
    iconBg: 'bg-indigo-500/20 text-indigo-600 dark:text-indigo-400',
    badge: 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300',
    tag: 'Microservice / Engine',
    icon: Server
  },
  client: {
    bg: 'bg-blue-500/10 dark:bg-blue-500/15',
    border: 'border-blue-500/35 hover:border-blue-500',
    iconBg: 'bg-blue-500/20 text-blue-600 dark:text-blue-400',
    badge: 'bg-blue-500/15 text-blue-700 dark:text-blue-300',
    tag: 'Client / Portal',
    icon: Globe
  },
  ai: {
    bg: 'bg-purple-500/10 dark:bg-purple-500/15',
    border: 'border-purple-500/35 hover:border-purple-500',
    iconBg: 'bg-purple-500/20 text-purple-600 dark:text-purple-400',
    badge: 'bg-purple-500/15 text-purple-700 dark:text-purple-300',
    tag: 'AI / Model Engine',
    icon: Cpu
  },
  decision: {
    bg: 'bg-rose-500/10 dark:bg-rose-500/15',
    border: 'border-rose-500/35 hover:border-rose-500',
    iconBg: 'bg-rose-500/20 text-rose-600 dark:text-rose-400',
    badge: 'bg-rose-500/15 text-rose-700 dark:text-rose-300',
    tag: 'Decision / Check',
    icon: GitBranch
  },
  default: {
    bg: 'bg-sky-500/10 dark:bg-sky-500/15',
    border: 'border-sky-500/35 hover:border-sky-500',
    iconBg: 'bg-sky-500/20 text-sky-600 dark:text-sky-400',
    badge: 'bg-sky-500/15 text-sky-700 dark:text-sky-300',
    tag: 'System Stage',
    icon: Zap
  }
};

/**
 * Custom React Flow Node: Architectural Node Card
 */
const ArchitecturalNodeComponent = ({ data }) => {
  const category = data.category || 'default';
  const style = CATEGORY_STYLES[category] || CATEGORY_STYLES.default;
  const Icon = style.icon;

  const targetPos = data.targetPosition || Position.Left;
  const sourcePos = data.sourcePosition || Position.Right;

  return (
    <div
      className={`relative w-[230px] rounded-xl border ${style.border} ${style.bg} backdrop-blur-md shadow-md hover:shadow-lg transition-all p-3 text-left group bg-white/95 dark:bg-[#0f172a]/95`}
    >
      {/* Target (Inbound) Handle */}
      <Handle
        type="target"
        position={targetPos}
        className="!w-3 !h-3 !bg-[#0c53a0] !border-2 !border-white dark:!border-[#0f172a] shadow-xs !opacity-90 hover:!scale-125 transition-transform"
      />

      {/* Header bar */}
      <div className="flex items-center justify-between gap-2 mb-1.5">
        <div className="flex items-center gap-1.5 min-w-0">
          <div className={`w-6 h-6 rounded-md ${style.iconBg} flex items-center justify-center shrink-0`}>
            <Icon size={13} />
          </div>
          <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${style.badge} uppercase tracking-wider truncate`}>
            {style.tag}
          </span>
        </div>
        <span className="font-mono text-[9px] text-gray-400 dark:text-gray-500 shrink-0 uppercase">
          {data.id}
        </span>
      </div>

      {/* Label Title */}
      <div className="mt-1">
        <p className="text-xs font-semibold text-gray-900 dark:text-gray-100 leading-snug line-clamp-2" title={data.label}>
          {data.label}
        </p>
      </div>

      {/* Source (Outbound) Handle */}
      <Handle
        type="source"
        position={sourcePos}
        className="!w-3 !h-3 !bg-[#38bdf8] !border-2 !border-white dark:!border-[#0f172a] shadow-xs !opacity-90 hover:!scale-125 transition-transform"
      />
    </div>
  );
};

const nodeTypes = {
  architecturalNode: ArchitecturalNodeComponent
};

/**
 * Robust diagram parser converting Mermaid / flowchart syntax into graph nodes & edges
 */
function parseArchitectureGraph(rawChart) {
  if (!rawChart || typeof rawChart !== 'string') return { nodes: [], edges: [], direction: 'LR' };

  let text = rawChart.trim();
  text = text.replace(/^```[a-z]*\n?/i, '').replace(/```$/i, '').trim();

  const lines = text.split('\n').map(l => l.trim()).filter(Boolean);

  let detectedDir = 'LR';
  for (const line of lines) {
    const dirMatch = line.match(/(?:graph|flowchart)\s+(LR|RL|TD|TB|BT)/i);
    if (dirMatch) {
      const d = dirMatch[1].toUpperCase();
      detectedDir = (d === 'TD' || d === 'TB') ? 'TB' : 'LR';
      break;
    }
  }

  const nodesMap = new Map();
  const edges = [];

  const cleanLabel = (raw) => {
    if (!raw) return '';
    return raw
      .replace(/^[\(\[\{]+|[\)\]\}]+$/g, '')
      .replace(/^"|"$/g, '')
      .trim();
  };

  const determineCategory = (label, id) => {
    const combined = `${label} ${id}`.toLowerCase();
    if (combined.includes('db') || combined.includes('data') || combined.includes('sql') || combined.includes('storage') || combined.includes('mongo') || combined.includes('redis') || combined.includes('warehouse') || combined.includes('lake')) {
      return 'database';
    }
    if (combined.includes('auth') || combined.includes('security') || combined.includes('shield') || combined.includes('irb') || combined.includes('compliance') || combined.includes('ethics') || combined.includes('consent') || combined.includes('audit')) {
      return 'security';
    }
    if (combined.includes('api') || combined.includes('gateway') || combined.includes('service') || combined.includes('server') || combined.includes('backend') || combined.includes('engine') || combined.includes('queue') || combined.includes('pipeline')) {
      return 'service';
    }
    if (combined.includes('client') || combined.includes('ui') || combined.includes('web') || combined.includes('portal') || combined.includes('mobile') || combined.includes('browser') || combined.includes('user') || combined.includes('patient') || combined.includes('physician')) {
      return 'client';
    }
    if (combined.includes('ai') || combined.includes('model') || combined.includes('llm') || combined.includes('gemini') || combined.includes('ml') || combined.includes('analysis')) {
      return 'ai';
    }
    if (combined.includes('decision') || combined.includes('check') || combined.includes('valid') || combined.includes('approve') || combined.includes('?')) {
      return 'decision';
    }
    return 'default';
  };

  const registerNode = (token) => {
    if (!token) return null;
    token = token.trim();

    // Match patterns like: ID[Label], ID(Label), ID[(Database)], ID{Decision}, ID([Pill])
    const m = token.match(/^([A-Za-z0-9_\-]+)\s*([\[\(\{]+[\s\S]*?[\]\)\}]+)$/);
    if (m) {
      const id = m[1].trim();
      const rawBrackets = m[2];
      const label = cleanLabel(rawBrackets) || id;
      const isDb = rawBrackets.includes('[(') || rawBrackets.includes(')]');
      const isDecision = rawBrackets.startsWith('{') && rawBrackets.endsWith('}');

      let category = determineCategory(label, id);
      if (isDb) category = 'database';
      if (isDecision) category = 'decision';

      if (!nodesMap.has(id)) {
        nodesMap.set(id, { id, label, category });
      } else {
        const existing = nodesMap.get(id);
        if (label && label !== id) existing.label = label;
      }
      return id;
    }

    // Bare node or single ID
    const cleanId = token.replace(/[^A-Za-z0-9_\-]/g, '').trim();
    if (!cleanId) return null;
    if (!nodesMap.has(cleanId)) {
      nodesMap.set(cleanId, { id: cleanId, label: cleanId, category: determineCategory(cleanId, cleanId) });
    }
    return cleanId;
  };

  const arrowRegex = /\s*(?:-->|==>|-\.->|->)\s*(?:\|([^|]+)\|)?\s*/g;

  lines.forEach(line => {
    if (line.startsWith('graph ') || line.startsWith('flowchart ') || line.startsWith('%%') || line.startsWith('subgraph') || line === 'end') {
      return;
    }

    const segments = line.split(/\s*(?:-->|==>|-\.->|->)(?:\|[^|]+\|)?\s*/).filter(Boolean);
    const connectors = [...line.matchAll(arrowRegex)];

    if (segments.length > 1 && connectors.length >= segments.length - 1) {
      for (let i = 0; i < segments.length - 1; i++) {
        const u = registerNode(segments[i]);
        const v = registerNode(segments[i + 1]);
        const edgeLabel = connectors[i]?.[1]?.trim() || '';
        if (u && v) {
          edges.push({
            id: `e_${u}_${v}_${edges.length}`,
            source: u,
            target: v,
            label: edgeLabel
          });
        }
      }
    } else {
      registerNode(line);
    }
  });

  // Fallback if no nodes parsed: convert numbered lines into sequential nodes
  if (nodesMap.size === 0) {
    let prevId = null;
    lines.forEach((l, idx) => {
      const clean = l.replace(/^[0-9]+[.)]\s*/, '').replace(/^[-*]\s*/, '').trim();
      if (clean.length > 2) {
        const curId = `stage_${idx + 1}`;
        nodesMap.set(curId, { id: curId, label: clean, category: determineCategory(clean, curId) });
        if (prevId) {
          edges.push({ id: `e_${prevId}_${curId}`, source: prevId, target: curId, label: '' });
        }
        prevId = curId;
      }
    });
  }

  return {
    nodes: Array.from(nodesMap.values()),
    edges,
    direction: detectedDir
  };
}

/**
 * Computes 2D Dagre hierarchical layout for React Flow nodes and edges
 */
function getLayoutedElements(rawNodes, rawEdges, direction = 'LR') {
  const dagreGraph = new dagre.graphlib.Graph();
  dagreGraph.setDefaultEdgeLabel(() => ({}));

  const isHorizontal = direction === 'LR';
  dagreGraph.setGraph({
    rankdir: direction,
    nodesep: 40,
    ranksep: 90
  });

  const nodeWidth = 230;
  const nodeHeight = 82;

  rawNodes.forEach(node => {
    dagreGraph.setNode(node.id, { width: nodeWidth, height: nodeHeight });
  });

  rawEdges.forEach(edge => {
    dagreGraph.setEdge(edge.source, edge.target);
  });

  dagre.layout(dagreGraph);

  const targetPos = isHorizontal ? Position.Left : Position.Top;
  const sourcePos = isHorizontal ? Position.Right : Position.Bottom;

  const layoutedNodes = rawNodes.map(node => {
    const nodeWithPos = dagreGraph.node(node.id);
    return {
      id: node.id,
      type: 'architecturalNode',
      targetPosition: targetPos,
      sourcePosition: sourcePos,
      position: {
        x: (nodeWithPos?.x || 0) - nodeWidth / 2,
        y: (nodeWithPos?.y || 0) - nodeHeight / 2
      },
      data: {
        ...node,
        targetPosition: targetPos,
        sourcePosition: sourcePos
      }
    };
  });

  const formattedEdges = rawEdges.map((edge, idx) => ({
    id: edge.id || `e_${idx}`,
    source: edge.source,
    target: edge.target,
    type: 'smoothstep',
    animated: true,
    label: edge.label || undefined,
    style: {
      stroke: '#3b82f6',
      strokeWidth: 2
    },
    markerEnd: {
      type: MarkerType.ArrowClosed,
      color: '#3b82f6',
      width: 16,
      height: 16
    },
    labelStyle: {
      fill: '#475569',
      fontWeight: 600,
      fontSize: 10
    },
    labelBgStyle: {
      fill: '#f8fafc',
      fillOpacity: 0.95,
      rx: 4,
      ry: 4
    },
    labelBgPadding: [6, 2]
  }));

  return { nodes: layoutedNodes, edges: formattedEdges };
}

/**
 * Main VisualFlowDiagram Component:
 * Real interactive architectural diagram powered by React Flow + Dagre layout.
 */
export const VisualFlowDiagram = ({ chart, title = 'System Architecture & Dataflow' }) => {
  const [copied, setCopied] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [showCode, setShowCode] = useState(false);
  const [layoutDir, setLayoutDir] = useState('LR'); // 'LR' or 'TB'
  const [reactFlowInstance, setReactFlowInstance] = useState(null);

  // Parse diagram text
  const parsed = useMemo(() => {
    return parseArchitectureGraph(chart);
  }, [chart]);

  // Set default direction from diagram if found
  useEffect(() => {
    if (parsed.direction) {
      setLayoutDir(parsed.direction);
    }
  }, [parsed.direction]);

  // Compute layout
  const { initialNodes, initialEdges } = useMemo(() => {
    const { nodes, edges } = getLayoutedElements(parsed.nodes, parsed.edges, layoutDir);
    return { initialNodes: nodes, initialEdges: edges };
  }, [parsed.nodes, parsed.edges, layoutDir]);

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  // Update nodes and edges when layout or parsed input changes
  useEffect(() => {
    setNodes(initialNodes);
    setEdges(initialEdges);
    if (reactFlowInstance) {
      setTimeout(() => {
        reactFlowInstance.fitView({ padding: 0.25, duration: 300 });
      }, 50);
    }
  }, [initialNodes, initialEdges, reactFlowInstance, setNodes, setEdges]);

  // Toggle layout direction (Horizontal LR vs Vertical TB)
  const toggleDirection = () => {
    setLayoutDir(prev => (prev === 'LR' ? 'TB' : 'LR'));
  };

  // Reset & fit view
  const handleResetView = () => {
    if (reactFlowInstance) {
      reactFlowInstance.fitView({ padding: 0.25, duration: 400 });
    }
  };

  // Copy Mermaid code
  const handleCopyCode = () => {
    navigator.clipboard.writeText(chart || '');
    setCopied(true);
    toast.success('Architecture specification copied!');
    setTimeout(() => setCopied(false), 2000);
  };

  // If no nodes could be parsed, render code block cleanly
  if (!parsed.nodes || parsed.nodes.length === 0) {
    return (
      <div className="my-3 p-4 rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] text-xs text-[var(--color-text-secondary)]">
        <pre className="font-mono text-xs overflow-x-auto m-0 text-gray-300">{chart}</pre>
      </div>
    );
  }

  return (
    <div
      className={`my-4 rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-bg-canvas)] shadow-md overflow-hidden transition-all duration-200 ${
        isExpanded ? 'fixed inset-3 sm:inset-6 z-50 flex flex-col bg-[var(--color-bg-canvas)] shadow-2xl backdrop-blur-xl' : ''
      }`}
    >
      {/* ── Top Header Bar ────────────────────────────────────────────── */}
      <div className="px-3.5 py-2.5 bg-[var(--color-bg-surface)] border-b border-[var(--color-border-subtle)] flex items-center justify-between gap-3 select-none">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-6 h-6 rounded-md bg-[#0c53a0]/15 text-[#0c53a0] dark:text-[#38bdf8] flex items-center justify-center shrink-0">
            <Workflow size={14} />
          </div>
          <div className="min-w-0">
            <h4 className="text-xs font-bold text-[var(--color-text-primary)] truncate">
              {title}
            </h4>
            <div className="flex items-center gap-2 text-[10px] text-[var(--color-text-muted)]">
              <span>{nodes.length} Components</span>
              <span>•</span>
              <span>{edges.length} Data Connectors</span>
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-1.5 shrink-0">
          {/* Toggle Direction (LR / TB) */}
          <button
            type="button"
            onClick={toggleDirection}
            className="flex items-center gap-1 px-2 py-1 rounded-lg border border-[var(--color-border-subtle)] bg-[var(--color-bg-canvas)] text-[11px] font-medium text-[var(--color-text-secondary)] hover:text-[#0c53a0] hover:border-[#0c53a0]/40 transition-colors cursor-pointer"
            title={`Switch to ${layoutDir === 'LR' ? 'Vertical (Top to Bottom)' : 'Horizontal (Left to Right)'} layout`}
          >
            <ArrowRightLeft size={12} />
            <span className="hidden sm:inline">{layoutDir === 'LR' ? 'Horizontal' : 'Vertical'}</span>
          </button>

          {/* Reset Zoom / Center */}
          <button
            type="button"
            onClick={handleResetView}
            className="p-1 rounded-lg border border-[var(--color-border-subtle)] bg-[var(--color-bg-canvas)] text-[var(--color-text-secondary)] hover:text-[#0c53a0] transition-colors cursor-pointer"
            title="Reset & Center View"
          >
            <RotateCcw size={12} />
          </button>

          {/* Toggle Raw Code */}
          <button
            type="button"
            onClick={() => setShowCode(prev => !prev)}
            className={`p-1 rounded-lg border transition-colors cursor-pointer ${
              showCode
                ? 'bg-[#0c53a0] text-white border-[#0c53a0]'
                : 'border-[var(--color-border-subtle)] bg-[var(--color-bg-canvas)] text-[var(--color-text-secondary)] hover:text-[#0c53a0]'
            }`}
            title="View Code Spec"
          >
            <Code2 size={13} />
          </button>

          {/* Copy Code */}
          <button
            type="button"
            onClick={handleCopyCode}
            className="p-1 rounded-lg border border-[var(--color-border-subtle)] bg-[var(--color-bg-canvas)] text-[var(--color-text-secondary)] hover:text-[#0c53a0] transition-colors cursor-pointer"
            title="Copy Diagram Code"
          >
            {copied ? <Check size={12} className="text-emerald-500" /> : <Copy size={12} />}
          </button>

          {/* Fullscreen Expand */}
          <button
            type="button"
            onClick={() => setIsExpanded(prev => !prev)}
            className="p-1 rounded-lg border border-[var(--color-border-subtle)] bg-[var(--color-bg-canvas)] text-[var(--color-text-secondary)] hover:text-[#0c53a0] transition-colors cursor-pointer"
            title={isExpanded ? 'Collapse' : 'Full Screen'}
          >
            {isExpanded ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
          </button>
        </div>
      </div>

      {/* ── Main Canvas Viewport ──────────────────────────────────────── */}
      {showCode ? (
        <div className="p-4 bg-[#090d16] text-gray-200 max-h-[400px] overflow-auto">
          <pre className="font-mono text-xs leading-relaxed m-0">
            <code>{chart}</code>
          </pre>
        </div>
      ) : (
        <div className={`relative w-full ${isExpanded ? 'flex-1 min-h-[500px]' : 'h-[360px] sm:h-[420px]'} bg-slate-50 dark:bg-[#070b14]`}>
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            nodeTypes={nodeTypes}
            onInit={setReactFlowInstance}
            fitView
            fitViewOptions={{ padding: 0.25 }}
            minZoom={0.2}
            maxZoom={2}
            attributionPosition="bottom-left"
            proOptions={{ hideAttribution: true }}
          >
            <Background variant={BackgroundVariant.Dots} gap={16} size={1.2} color="#94a3b830" />
            <Controls showInteractive={false} className="!bg-white dark:!bg-[#0f172a] !border-[var(--color-border-subtle)] !shadow-md !rounded-xl" />
            <MiniMap
              nodeColor={(n) => {
                const cat = n?.data?.category;
                if (cat === 'database') return '#10b981';
                if (cat === 'security') return '#f59e0b';
                if (cat === 'service') return '#6366f1';
                if (cat === 'client') return '#3b82f6';
                if (cat === 'ai') return '#a855f7';
                return '#0284c7';
              }}
              maskColor="rgba(0, 0, 0, 0.15)"
              className="!w-28 !h-20 !rounded-lg !border !border-[var(--color-border-subtle)] hidden sm:block !bg-white/90 dark:!bg-[#0f172a]/90"
            />
          </ReactFlow>
        </div>
      )}

      {/* ── Footer Bar ─────────────────────────────────────────────────── */}
      <div className="px-3.5 py-1.5 bg-[var(--color-bg-surface)] border-t border-[var(--color-border-subtle)] flex items-center justify-between text-[11px] text-[var(--color-text-muted)] select-none">
        <span className="flex items-center gap-1.5 font-medium">
          <Sparkles size={11} className="text-[#0c53a0]" />
          <span>Interactive Architectural Canvas • Pan, Zoom & Drag Nodes</span>
        </span>
        <span className="hidden sm:inline font-mono text-[10px]">
          React Flow Engine
        </span>
      </div>
    </div>
  );
};

export default VisualFlowDiagram;
