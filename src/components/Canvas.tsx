import React, { useRef, useEffect, useCallback, useState } from 'react';
import * as d3 from 'd3';
import { useStore, NODE_COLORS, STATUS_COLORS, type PipelineNode } from '../store';

const NODE_WIDTH = 180;
const NODE_HEIGHT = 72;
const PORT_RADIUS = 6;

export function Canvas() {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const {
    nodes,
    edges,
    selectedNodeId,
    theme,
    zoom,
    offset,
    connectingFrom,
    addNode,
    moveNode,
    selectNode,
    addEdge,
    setZoom,
    setOffset,
    setConnectingFrom,
    pushHistory,
  } = useStore();

  const [dimensions, setDimensions] = useState({ width: 800, height: 600 });
  const [tempEdge, setTempEdge] = useState<{ x: number; y: number } | null>(null);
  const [isDraggingCanvas, setIsDraggingCanvas] = useState(false);
  const dragStartRef = useRef<{ x: number; y: number } | null>(null);

  // Resize observer
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setDimensions({
          width: entry.contentRect.width,
          height: entry.contentRect.height,
        });
      }
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  // Mouse wheel zoom
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      const delta = e.deltaY > 0 ? -0.08 : 0.08;
      setZoom(zoom + delta);
    };
    svg.addEventListener('wheel', handleWheel, { passive: false });
    return () => svg.removeEventListener('wheel', handleWheel);
  }, [zoom, setZoom]);

  // Transform screen coords to canvas coords
  const screenToCanvas = useCallback(
    (sx: number, sy: number) => ({
      x: (sx - offset.x) / zoom,
      y: (sy - offset.y) / zoom,
    }),
    [zoom, offset]
  );

  // Handle canvas drag (pan)
  const handleCanvasMouseDown = (e: React.MouseEvent) => {
    if (e.target === svgRef.current || (e.target as SVGElement).classList.contains('canvas-bg')) {
      selectNode(null);
      setIsDraggingCanvas(true);
      dragStartRef.current = { x: e.clientX - offset.x, y: e.clientY - offset.y };
    }
  };

  const handleCanvasMouseMove = (e: React.MouseEvent) => {
    if (isDraggingCanvas && dragStartRef.current) {
      setOffset({
        x: e.clientX - dragStartRef.current.x,
        y: e.clientY - dragStartRef.current.y,
      });
    }
    if (connectingFrom && tempEdge) {
      const rect = svgRef.current?.getBoundingClientRect();
      if (rect) {
        const pos = screenToCanvas(e.clientX - rect.left, e.clientY - rect.top);
        setTempEdge(pos);
      }
    }
  };

  const handleCanvasMouseUp = () => {
    if (isDraggingCanvas) {
      setIsDraggingCanvas(false);
      dragStartRef.current = null;
    }
    if (connectingFrom) {
      setConnectingFrom(null);
      setTempEdge(null);
    }
  };

  // Handle drop from sidebar
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const nodeType = e.dataTransfer.getData('nodeType') as PipelineNode['type'];
    if (!nodeType) return;
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect) return;
    const pos = screenToCanvas(e.clientX - rect.left, e.clientY - rect.top);
    addNode(nodeType, { x: pos.x - NODE_WIDTH / 2, y: pos.y - NODE_HEIGHT / 2 });
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
  };

  // Start connecting from output port
  const handlePortMouseDown = (nodeId: string, portType: 'output' | 'input', e: React.MouseEvent) => {
    e.stopPropagation();
    if (portType === 'output') {
      setConnectingFrom(nodeId);
      const node = nodes.find((n) => n.id === nodeId);
      if (node) {
        setTempEdge({
          x: node.position.x + NODE_WIDTH,
          y: node.position.y + NODE_HEIGHT / 2,
        });
      }
    } else if (connectingFrom) {
      // Complete connection to input port
      addEdge(connectingFrom, nodeId);
      setConnectingFrom(null);
      setTempEdge(null);
    }
  };

  // Handle port mouse up (complete connection)
  const handlePortMouseUp = (nodeId: string, portType: 'input' | 'output', e: React.MouseEvent) => {
    e.stopPropagation();
    if (connectingFrom && portType === 'input' && connectingFrom !== nodeId) {
      addEdge(connectingFrom, nodeId);
      setConnectingFrom(null);
      setTempEdge(null);
    }
  };

  // Compute edge path (smooth cubic bezier)
  const getEdgePath = (sourceNode: PipelineNode, targetNode: PipelineNode) => {
    const sx = sourceNode.position.x + NODE_WIDTH;
    const sy = sourceNode.position.y + NODE_HEIGHT / 2;
    const tx = targetNode.position.x;
    const ty = targetNode.position.y + NODE_HEIGHT / 2;
    const dx = Math.abs(tx - sx) * 0.5;
    return `M ${sx} ${sy} C ${sx + dx} ${sy}, ${tx - dx} ${ty}, ${tx} ${ty}`;
  };

  // Temp edge path while connecting
  const getTempEdgePath = (sourceNode: PipelineNode) => {
    if (!tempEdge) return '';
    const sx = sourceNode.position.x + NODE_WIDTH;
    const sy = sourceNode.position.y + NODE_HEIGHT / 2;
    const tx = tempEdge.x;
    const ty = tempEdge.y;
    const dx = Math.abs(tx - sx) * 0.5;
    return `M ${sx} ${sy} C ${sx + dx} ${sy}, ${tx - dx} ${ty}, ${tx} ${ty}`;
  };

  const isDark = theme === 'dark';

  // Node icon paths for each type
  const getNodeIcon = (type: string) => {
    switch (type) {
      case 'source':
        return (
          <g>
            <circle cx="10" cy="10" r="7" fill="none" stroke="currentColor" strokeWidth="1.5" />
            <circle cx="10" cy="10" r="3" fill="currentColor" />
          </g>
        );
      case 'transform':
        return (
          <g>
            <path d="M3 10 L10 3 L17 10 L10 17 Z" fill="none" stroke="currentColor" strokeWidth="1.5" />
          </g>
        );
      case 'filter':
        return (
          <g>
            <path d="M3 4 L17 4 L12 11 L12 17 L8 17 L8 11 Z" fill="none" stroke="currentColor" strokeWidth="1.5" />
          </g>
        );
      case 'sink':
        return (
          <g>
            <rect x="3" y="5" width="14" height="10" rx="2" fill="none" stroke="currentColor" strokeWidth="1.5" />
            <path d="M7 9 L9 12 L13 8" fill="none" stroke="currentColor" strokeWidth="1.5" />
          </g>
        );
      case 'merge':
        return (
          <g>
            <path d="M3 5 L10 10 L3 15" fill="none" stroke="currentColor" strokeWidth="1.5" />
            <path d="M10 10 L17 10" fill="none" stroke="currentColor" strokeWidth="1.5" />
          </g>
        );
      case 'split':
        return (
          <g>
            <path d="M17 5 L10 10 L17 15" fill="none" stroke="currentColor" strokeWidth="1.5" />
            <path d="M3 10 L10 10" fill="none" stroke="currentColor" strokeWidth="1.5" />
          </g>
        );
      default:
        return null;
    }
  };

  return (
    <div
      ref={containerRef}
      className="w-full h-full overflow-hidden canvas-grid"
      onDrop={handleDrop}
      onDragOver={handleDragOver}
    >
      <svg
        ref={svgRef}
        width={dimensions.width}
        height={dimensions.height}
        className="select-none"
        onMouseDown={handleCanvasMouseDown}
        onMouseMove={handleCanvasMouseMove}
        onMouseUp={handleCanvasMouseUp}
        onMouseLeave={handleCanvasMouseUp}
      >
        {/* Definitions for markers and filters */}
        <defs>
          {/* Arrow marker for edges */}
          <marker
            id="arrowhead"
            markerWidth="10"
            markerHeight="7"
            refX="9"
            refY="3.5"
            orient="auto"
          >
            <polygon
              points="0 0, 10 3.5, 0 7"
              fill={isDark ? '#64748b' : '#94a3b8'}
            />
          </marker>
          <marker
            id="arrowhead-active"
            markerWidth="10"
            markerHeight="7"
            refX="9"
            refY="3.5"
            orient="auto"
          >
            <polygon points="0 0, 10 3.5, 0 7" fill="#3b82f6" />
          </marker>

          {/* Glow filter for selected nodes */}
          <filter id="glow-select" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feFlood floodColor="#3b82f6" floodOpacity="0.6" result="color" />
            <feComposite in="color" in2="blur" operator="in" result="glow" />
            <feMerge>
              <feMergeNode in="glow" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          {/* Shadow filter for nodes */}
          <filter id="node-shadow" x="-10%" y="-10%" width="130%" height="140%">
            <feDropShadow dx="0" dy="2" stdDeviation="3" floodOpacity="0.25" />
          </filter>

          {/* Running animation glow */}
          <filter id="glow-running" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="6" result="blur" />
            <feFlood floodColor="#facc15" floodOpacity="0.4" result="color" />
            <feComposite in="color" in2="blur" operator="in" result="glow" />
            <feMerge>
              <feMergeNode in="glow" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Canvas background (click target) */}
        <rect
          className="canvas-bg"
          width={dimensions.width}
          height={dimensions.height}
          fill="transparent"
        />

        {/* Transform group for zoom and pan */}
        <g transform={`translate(${offset.x}, ${offset.y}) scale(${zoom})`}>
          {/* Edges */}
          {edges.map((edge) => {
            const sourceNode = nodes.find((n) => n.id === edge.source);
            const targetNode = nodes.find((n) => n.id === edge.target);
            if (!sourceNode || !targetNode) return null;
            const path = getEdgePath(sourceNode, targetNode);
            return (
              <g key={edge.id}>
                {/* Edge shadow / hit area */}
                <path
                  d={path}
                  fill="none"
                  stroke="transparent"
                  strokeWidth={12}
                  style={{ cursor: 'pointer' }}
                  onClick={(e) => {
                    e.stopPropagation();
                    useStore.getState().removeEdge(edge.id);
                  }}
                />
                {/* Edge background */}
                <path
                  d={path}
                  fill="none"
                  stroke={isDark ? '#334155' : '#cbd5e1'}
                  strokeWidth={3}
                  strokeLinecap="round"
                />
                {/* Edge animated flow */}
                {edge.animated && (
                  <path
                    d={path}
                    fill="none"
                    stroke={isDark ? '#60a5fa' : '#3b82f6'}
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeDasharray="8 4"
                    markerEnd="url(#arrowhead-active)"
                    className="edge-animated"
                  />
                )}
                {!edge.animated && (
                  <path
                    d={path}
                    fill="none"
                    stroke={isDark ? '#475569' : '#94a3b8'}
                    strokeWidth={2}
                    strokeLinecap="round"
                    markerEnd="url(#arrowhead)"
                  />
                )}
              </g>
            );
          })}

          {/* Temporary edge while connecting */}
          {connectingFrom && tempEdge && (() => {
            const sourceNode = nodes.find((n) => n.id === connectingFrom);
            if (!sourceNode) return null;
            const path = getTempEdgePath(sourceNode);
            return (
              <path
                d={path}
                fill="none"
                stroke="#3b82f6"
                strokeWidth={2}
                strokeDasharray="6 3"
                strokeLinecap="round"
                opacity={0.7}
              />
            );
          })()}

          {/* Nodes */}
          {nodes.map((node) => {
            const color = NODE_COLORS[node.type] || '#6b7280';
            const statusColor = STATUS_COLORS[node.status] || '#94a3b8';
            const isSelected = selectedNodeId === node.id;
            const isRunning = node.status === 'running';

            return (
              <NodeElement
                key={node.id}
                node={node}
                color={color}
                statusColor={statusColor}
                isSelected={isSelected}
                isRunning={isRunning}
                isDark={isDark}
                icon={getNodeIcon(node.type)}
                onSelect={() => selectNode(node.id)}
                onMove={(pos) => moveNode(node.id, pos)}
                onMoveEnd={() => pushHistory()}
                onPortMouseDown={(portType, e) =>
                  handlePortMouseDown(node.id, portType, e)
                }
                onPortMouseUp={(portType, e) =>
                  handlePortMouseUp(node.id, portType, e)
                }
                zoom={zoom}
              />
            );
          })}
        </g>
      </svg>
    </div>
  );
}

// ---- NodeElement (inner SVG component for a single node) ----

interface NodeElementProps {
  node: PipelineNode;
  color: string;
  statusColor: string;
  isSelected: boolean;
  isRunning: boolean;
  isDark: boolean;
  icon: React.ReactNode;
  onSelect: () => void;
  onMove: (pos: { x: number; y: number }) => void;
  onMoveEnd: () => void;
  onPortMouseDown: (type: 'input' | 'output', e: React.MouseEvent) => void;
  onPortMouseUp: (type: 'input' | 'output', e: React.MouseEvent) => void;
  zoom: number;
}

function NodeElement({
  node,
  color,
  statusColor,
  isSelected,
  isRunning,
  isDark,
  icon,
  onSelect,
  onMove,
  onMoveEnd,
  onPortMouseDown,
  onPortMouseUp,
  zoom,
}: NodeElementProps) {
  const groupRef = useRef<SVGGElement>(null);
  const isDragging = useRef(false);
  const dragOffset = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const el = groupRef.current;
    if (!el) return;

    const handleMouseDown = (e: MouseEvent) => {
      // Ignore if clicking on port
      if ((e.target as Element)?.classList.contains('port-circle')) return;
      e.stopPropagation();
      isDragging.current = true;
      dragOffset.current = {
        x: e.clientX / zoom - node.position.x,
        y: e.clientY / zoom - node.position.y,
      };
      onSelect();

      const handleMouseMove = (e: MouseEvent) => {
        if (!isDragging.current) return;
        const newX = e.clientX / zoom - dragOffset.current.x;
        const newY = e.clientY / zoom - dragOffset.current.y;
        onMove({ x: newX, y: newY });
      };

      const handleMouseUp = () => {
        if (isDragging.current) {
          isDragging.current = false;
          onMoveEnd();
        }
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);
      };

      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    };

    el.addEventListener('mousedown', handleMouseDown);
    return () => el.removeEventListener('mousedown', handleMouseDown);
  }, [node.position, zoom, onSelect, onMove, onMoveEnd]);

  const bgColor = isDark ? '#1e293b' : '#ffffff';
  const borderColor = isSelected ? '#3b82f6' : isDark ? '#334155' : '#e2e8f0';
  const filter = isSelected
    ? 'url(#glow-select)'
    : isRunning
    ? 'url(#glow-running)'
    : 'url(#node-shadow)';

  return (
    <g
      ref={groupRef}
      transform={`translate(${node.position.x}, ${node.position.y})`}
      style={{ cursor: 'grab' }}
      filter={filter}
    >
      {/* Node body */}
      <rect
        width={NODE_WIDTH}
        height={NODE_HEIGHT}
        rx={12}
        ry={12}
        fill={bgColor}
        stroke={borderColor}
        strokeWidth={isSelected ? 2.5 : 1.5}
        className={isRunning ? 'node-running' : ''}
      />

      {/* Color accent bar on left */}
      <rect
        x={0}
        y={0}
        width={6}
        height={NODE_HEIGHT}
        rx={3}
        fill={color}
        clipPath="inset(0 0 0 0 round 12px 0 0 12px)"
      />
      <rect x={0} y={12} width={6} height={NODE_HEIGHT - 24} fill={color} />

      {/* Icon */}
      <g transform="translate(16, 16)" style={{ color: color }}>
        <svg width="20" height="20" viewBox="0 0 20 20">
          {icon}
        </svg>
      </g>

      {/* Label */}
      <text
        x={44}
        y={28}
        fontSize={13}
        fontWeight={600}
        fill={isDark ? '#f1f5f9' : '#1e293b'}
        fontFamily="Inter, sans-serif"
      >
        {node.label}
      </text>

      {/* Type badge */}
      <text
        x={44}
        y={44}
        fontSize={10}
        fill={isDark ? '#94a3b8' : '#64748b'}
        fontFamily="Inter, sans-serif"
      >
        {node.type.charAt(0).toUpperCase() + node.type.slice(1)}
      </text>

      {/* Throughput (shown when available) */}
      {node.throughput !== undefined && (
        <text
          x={44}
          y={60}
          fontSize={10}
          fontWeight={500}
          fill={color}
          fontFamily="Inter, sans-serif"
        >
          {node.throughput.toLocaleString()} rows/s
        </text>
      )}

      {/* Status indicator dot */}
      <circle
        cx={NODE_WIDTH - 16}
        cy={16}
        r={5}
        fill={statusColor}
        stroke={bgColor}
        strokeWidth={2}
      >
        {isRunning && (
          <animate
            attributeName="r"
            values="5;7;5"
            dur="1s"
            repeatCount="indefinite"
          />
        )}
      </circle>

      {/* Input port (left center) */}
      <circle
        className="port-circle"
        cx={0}
        cy={NODE_HEIGHT / 2}
        r={PORT_RADIUS}
        fill={isDark ? '#475569' : '#94a3b8'}
        stroke={isDark ? '#1e293b' : '#ffffff'}
        strokeWidth={2}
        style={{ cursor: 'crosshair' }}
        onMouseDown={(e) => onPortMouseDown('input', e)}
        onMouseUp={(e) => onPortMouseUp('input', e)}
      />

      {/* Output port (right center) */}
      <circle
        className="port-circle"
        cx={NODE_WIDTH}
        cy={NODE_HEIGHT / 2}
        r={PORT_RADIUS}
        fill={color}
        stroke={isDark ? '#1e293b' : '#ffffff'}
        strokeWidth={2}
        style={{ cursor: 'crosshair' }}
        onMouseDown={(e) => onPortMouseDown('output', e)}
        onMouseUp={(e) => onPortMouseUp('output', e)}
      />
    </g>
  );
}
