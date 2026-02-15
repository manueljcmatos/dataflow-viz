import React, { useMemo } from 'react';
import { useStore, NODE_COLORS } from '../store';

const MINIMAP_WIDTH = 180;
const MINIMAP_HEIGHT = 120;
const MINIMAP_PADDING = 20;
const NODE_WIDTH = 180;
const NODE_HEIGHT = 72;

export function MiniMap() {
  const { nodes, edges, theme, zoom, offset } = useStore();
  const isDark = theme === 'dark';

  // Compute bounds of all nodes
  const bounds = useMemo(() => {
    if (nodes.length === 0) {
      return { minX: 0, minY: 0, maxX: 1000, maxY: 800 };
    }
    let minX = Infinity,
      minY = Infinity,
      maxX = -Infinity,
      maxY = -Infinity;
    for (const node of nodes) {
      minX = Math.min(minX, node.position.x);
      minY = Math.min(minY, node.position.y);
      maxX = Math.max(maxX, node.position.x + NODE_WIDTH);
      maxY = Math.max(maxY, node.position.y + NODE_HEIGHT);
    }
    // Add padding
    const pad = 100;
    return {
      minX: minX - pad,
      minY: minY - pad,
      maxX: maxX + pad,
      maxY: maxY + pad,
    };
  }, [nodes]);

  const worldWidth = bounds.maxX - bounds.minX;
  const worldHeight = bounds.maxY - bounds.minY;

  // Scale to fit minimap
  const scaleX = (MINIMAP_WIDTH - MINIMAP_PADDING * 2) / worldWidth;
  const scaleY = (MINIMAP_HEIGHT - MINIMAP_PADDING * 2) / worldHeight;
  const scale = Math.min(scaleX, scaleY);

  const toMiniX = (x: number) => (x - bounds.minX) * scale + MINIMAP_PADDING;
  const toMiniY = (y: number) => (y - bounds.minY) * scale + MINIMAP_PADDING;

  // Viewport rectangle
  const vpWidth = (window.innerWidth || 1000) / zoom;
  const vpHeight = (window.innerHeight || 800) / zoom;
  const vpX = toMiniX(-offset.x / zoom);
  const vpY = toMiniY(-offset.y / zoom);
  const vpW = vpWidth * scale;
  const vpH = vpHeight * scale;

  const handleMiniMapClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    // Convert minimap coords back to world coords
    const worldX = (clickX - MINIMAP_PADDING) / scale + bounds.minX;
    const worldY = (clickY - MINIMAP_PADDING) / scale + bounds.minY;

    // Center viewport on clicked point
    const newOffsetX = -(worldX - vpWidth / 2) * zoom;
    const newOffsetY = -(worldY - vpHeight / 2) * zoom;
    useStore.getState().setOffset({ x: newOffsetX, y: newOffsetY });
  };

  if (nodes.length === 0) return null;

  return (
    <div
      className={`absolute bottom-4 right-4 rounded-lg border overflow-hidden shadow-lg ${
        isDark
          ? 'bg-gray-800/80 border-gray-700 backdrop-blur-sm'
          : 'bg-white/80 border-gray-200 backdrop-blur-sm'
      }`}
    >
      <svg
        width={MINIMAP_WIDTH}
        height={MINIMAP_HEIGHT}
        onClick={handleMiniMapClick}
        className="cursor-pointer"
      >
        {/* Background */}
        <rect
          width={MINIMAP_WIDTH}
          height={MINIMAP_HEIGHT}
          fill={isDark ? '#1e293b' : '#f8fafc'}
          opacity={0.5}
        />

        {/* Edges */}
        {edges.map((edge) => {
          const sourceNode = nodes.find((n) => n.id === edge.source);
          const targetNode = nodes.find((n) => n.id === edge.target);
          if (!sourceNode || !targetNode) return null;
          return (
            <line
              key={edge.id}
              x1={toMiniX(sourceNode.position.x + NODE_WIDTH / 2)}
              y1={toMiniY(sourceNode.position.y + NODE_HEIGHT / 2)}
              x2={toMiniX(targetNode.position.x + NODE_WIDTH / 2)}
              y2={toMiniY(targetNode.position.y + NODE_HEIGHT / 2)}
              stroke={isDark ? '#475569' : '#94a3b8'}
              strokeWidth={1}
            />
          );
        })}

        {/* Nodes */}
        {nodes.map((node) => (
          <rect
            key={node.id}
            x={toMiniX(node.position.x)}
            y={toMiniY(node.position.y)}
            width={Math.max(NODE_WIDTH * scale, 4)}
            height={Math.max(NODE_HEIGHT * scale, 3)}
            rx={1}
            fill={NODE_COLORS[node.type] || '#6b7280'}
            opacity={0.8}
          />
        ))}

        {/* Viewport indicator */}
        <rect
          x={vpX}
          y={vpY}
          width={vpW}
          height={vpH}
          fill="transparent"
          stroke="#3b82f6"
          strokeWidth={1.5}
          rx={1}
          opacity={0.6}
        />
      </svg>
    </div>
  );
}
