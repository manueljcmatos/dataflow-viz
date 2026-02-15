import React from 'react';
import { NODE_COLORS, STATUS_COLORS, type PipelineNode } from '../store';

/**
 * Standalone Node component for rendering a pipeline node outside SVG context.
 * Used in drag previews, thumbnails, and documentation.
 *
 * For the main canvas, node rendering is handled inline within Canvas.tsx
 * as SVG <g> elements for optimal D3 integration and performance.
 */

interface NodeProps {
  node: PipelineNode;
  selected?: boolean;
  compact?: boolean;
}

export function Node({ node, selected = false, compact = false }: NodeProps) {
  const color = NODE_COLORS[node.type] || '#6b7280';
  const statusColor = STATUS_COLORS[node.status] || '#94a3b8';
  const isRunning = node.status === 'running';

  if (compact) {
    return (
      <div
        className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-sm ${
          selected ? 'ring-2 ring-blue-500' : ''
        }`}
        style={{ borderColor: color + '40' }}
      >
        <div
          className="w-2.5 h-2.5 rounded-full"
          style={{ backgroundColor: color }}
        />
        <span className="font-medium">{node.label}</span>
        <div
          className="w-2 h-2 rounded-full"
          style={{ backgroundColor: statusColor }}
        />
      </div>
    );
  }

  return (
    <div
      className={`relative w-44 rounded-xl border-2 overflow-hidden shadow-md transition-all ${
        selected ? 'ring-2 ring-blue-500 ring-offset-2' : ''
      } ${isRunning ? 'animate-pulse' : ''}`}
      style={{ borderColor: color + '60' }}
    >
      {/* Color accent */}
      <div className="h-1" style={{ backgroundColor: color }} />

      <div className="p-3">
        {/* Header */}
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <div
              className="w-6 h-6 rounded-md flex items-center justify-center text-xs font-bold text-white"
              style={{ backgroundColor: color }}
            >
              {node.type.charAt(0).toUpperCase()}
            </div>
            <span className="text-sm font-semibold truncate">{node.label}</span>
          </div>
          <div
            className="w-3 h-3 rounded-full border-2 border-white"
            style={{ backgroundColor: statusColor }}
          />
        </div>

        {/* Type label */}
        <div className="text-xs text-gray-500 capitalize mb-1">{node.type}</div>

        {/* Throughput */}
        {node.throughput !== undefined && (
          <div className="text-xs font-mono" style={{ color }}>
            {node.throughput.toLocaleString()} rows/s
          </div>
        )}
      </div>

      {/* Ports */}
      <div className="absolute top-1/2 -left-1.5 transform -translate-y-1/2">
        <div
          className="w-3 h-3 rounded-full border-2 border-white"
          style={{ backgroundColor: '#94a3b8' }}
        />
      </div>
      <div className="absolute top-1/2 -right-1.5 transform -translate-y-1/2">
        <div
          className="w-3 h-3 rounded-full border-2 border-white"
          style={{ backgroundColor: color }}
        />
      </div>
    </div>
  );
}

/**
 * Returns the SVG icon for a given node type.
 * Used by Canvas.tsx for inline SVG rendering.
 */
export function getNodeTypeIcon(type: string): string {
  switch (type) {
    case 'source':
      return 'M10 3a7 7 0 100 14 7 7 0 000-14zm0 4a3 3 0 110 6 3 3 0 010-6z';
    case 'transform':
      return 'M3 10l7-7 7 7-7 7z';
    case 'filter':
      return 'M3 4h14l-5 7v6H8v-6z';
    case 'sink':
      return 'M3 5h14v10H3zM7 9l2 3 4-4';
    case 'merge':
      return 'M3 5l7 5-7 5M10 10h7';
    case 'split':
      return 'M17 5l-7 5 7 5M3 10h7';
    default:
      return '';
  }
}

/**
 * Color palette for node types.
 * Re-exported for convenience.
 */
export const nodeColorPalette = NODE_COLORS;

export default Node;
