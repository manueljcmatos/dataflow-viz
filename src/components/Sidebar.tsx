import React from 'react';
import {
  Database,
  Shuffle,
  Filter,
  HardDrive,
  GitMerge,
  GitBranch,
  X,
  Trash2,
} from 'lucide-react';
import { useStore, NODE_COLORS, type PipelineNode } from '../store';

const NODE_TYPES: {
  type: PipelineNode['type'];
  label: string;
  description: string;
  icon: React.ReactNode;
}[] = [
  {
    type: 'source',
    label: 'Source',
    description: 'Data input source',
    icon: <Database size={18} />,
  },
  {
    type: 'transform',
    label: 'Transform',
    description: 'Data transformation',
    icon: <Shuffle size={18} />,
  },
  {
    type: 'filter',
    label: 'Filter',
    description: 'Conditional filter',
    icon: <Filter size={18} />,
  },
  {
    type: 'sink',
    label: 'Sink',
    description: 'Output destination',
    icon: <HardDrive size={18} />,
  },
  {
    type: 'merge',
    label: 'Merge',
    description: 'Combine data streams',
    icon: <GitMerge size={18} />,
  },
  {
    type: 'split',
    label: 'Split',
    description: 'Branch data stream',
    icon: <GitBranch size={18} />,
  },
];

export function Sidebar() {
  const { theme, nodes, selectedNodeId, selectNode, updateNode, removeNode } =
    useStore();
  const isDark = theme === 'dark';

  const selectedNode = selectedNodeId
    ? nodes.find((n) => n.id === selectedNodeId)
    : null;

  const handleDragStart = (
    e: React.DragEvent,
    type: PipelineNode['type']
  ) => {
    e.dataTransfer.setData('nodeType', type);
    e.dataTransfer.effectAllowed = 'copy';
  };

  return (
    <aside
      className={`w-64 flex flex-col border-r overflow-y-auto ${
        isDark
          ? 'bg-gray-800/50 border-gray-700'
          : 'bg-white border-gray-200'
      }`}
    >
      {/* Node palette */}
      <div className="p-4">
        <h2
          className={`text-xs font-semibold uppercase tracking-wider mb-3 ${
            isDark ? 'text-gray-400' : 'text-gray-500'
          }`}
        >
          Node Types
        </h2>
        <div className="space-y-1.5">
          {NODE_TYPES.map(({ type, label, description, icon }) => {
            const color = NODE_COLORS[type];
            return (
              <div
                key={type}
                draggable
                onDragStart={(e) => handleDragStart(e, type)}
                className={`drag-node-item ${
                  isDark
                    ? 'bg-gray-700/50 hover:bg-gray-700 text-gray-200'
                    : 'bg-gray-50 hover:bg-gray-100 text-gray-700'
                }`}
              >
                <div
                  className="flex items-center justify-center w-8 h-8 rounded-lg"
                  style={{ backgroundColor: color + '20', color }}
                >
                  {icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium">{label}</div>
                  <div
                    className={`text-xs truncate ${
                      isDark ? 'text-gray-400' : 'text-gray-500'
                    }`}
                  >
                    {description}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        <p
          className={`text-xs mt-3 ${
            isDark ? 'text-gray-500' : 'text-gray-400'
          }`}
        >
          Drag nodes onto the canvas to build your pipeline.
        </p>
      </div>

      {/* Divider */}
      <div className={`border-t ${isDark ? 'border-gray-700' : 'border-gray-200'}`} />

      {/* Properties panel */}
      <div className="p-4 flex-1">
        <h2
          className={`text-xs font-semibold uppercase tracking-wider mb-3 ${
            isDark ? 'text-gray-400' : 'text-gray-500'
          }`}
        >
          Properties
        </h2>

        {selectedNode ? (
          <div className="space-y-3">
            {/* Node header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: NODE_COLORS[selectedNode.type] }}
                />
                <span className="text-sm font-semibold">
                  {selectedNode.type.charAt(0).toUpperCase() +
                    selectedNode.type.slice(1)}
                </span>
              </div>
              <button
                onClick={() => selectNode(null)}
                className={`p-1 rounded transition-colors ${
                  isDark ? 'hover:bg-gray-700' : 'hover:bg-gray-100'
                }`}
              >
                <X size={14} />
              </button>
            </div>

            {/* Label input */}
            <div>
              <label
                className={`block text-xs mb-1 ${
                  isDark ? 'text-gray-400' : 'text-gray-500'
                }`}
              >
                Label
              </label>
              <input
                type="text"
                value={selectedNode.label}
                onChange={(e) =>
                  updateNode(selectedNode.id, { label: e.target.value })
                }
                className={`w-full px-2.5 py-1.5 rounded-lg text-sm border outline-none transition-colors ${
                  isDark
                    ? 'bg-gray-700 border-gray-600 text-gray-200 focus:border-blue-500'
                    : 'bg-gray-50 border-gray-200 text-gray-800 focus:border-blue-500'
                }`}
              />
            </div>

            {/* Position */}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label
                  className={`block text-xs mb-1 ${
                    isDark ? 'text-gray-400' : 'text-gray-500'
                  }`}
                >
                  X
                </label>
                <input
                  type="number"
                  value={Math.round(selectedNode.position.x)}
                  onChange={(e) =>
                    useStore.getState().moveNode(selectedNode.id, {
                      x: Number(e.target.value),
                      y: selectedNode.position.y,
                    })
                  }
                  className={`w-full px-2.5 py-1.5 rounded-lg text-sm border outline-none ${
                    isDark
                      ? 'bg-gray-700 border-gray-600 text-gray-200'
                      : 'bg-gray-50 border-gray-200 text-gray-800'
                  }`}
                />
              </div>
              <div>
                <label
                  className={`block text-xs mb-1 ${
                    isDark ? 'text-gray-400' : 'text-gray-500'
                  }`}
                >
                  Y
                </label>
                <input
                  type="number"
                  value={Math.round(selectedNode.position.y)}
                  onChange={(e) =>
                    useStore.getState().moveNode(selectedNode.id, {
                      x: selectedNode.position.x,
                      y: Number(e.target.value),
                    })
                  }
                  className={`w-full px-2.5 py-1.5 rounded-lg text-sm border outline-none ${
                    isDark
                      ? 'bg-gray-700 border-gray-600 text-gray-200'
                      : 'bg-gray-50 border-gray-200 text-gray-800'
                  }`}
                />
              </div>
            </div>

            {/* Status */}
            <div>
              <label
                className={`block text-xs mb-1 ${
                  isDark ? 'text-gray-400' : 'text-gray-500'
                }`}
              >
                Status
              </label>
              <div className="flex items-center gap-2">
                <div
                  className="w-2.5 h-2.5 rounded-full"
                  style={{
                    backgroundColor:
                      selectedNode.status === 'idle'
                        ? '#94a3b8'
                        : selectedNode.status === 'running'
                        ? '#facc15'
                        : selectedNode.status === 'success'
                        ? '#22c55e'
                        : '#ef4444',
                  }}
                />
                <span className="text-sm capitalize">
                  {selectedNode.status}
                </span>
              </div>
            </div>

            {/* Throughput */}
            {selectedNode.throughput !== undefined && (
              <div>
                <label
                  className={`block text-xs mb-1 ${
                    isDark ? 'text-gray-400' : 'text-gray-500'
                  }`}
                >
                  Throughput
                </label>
                <span className="text-sm font-mono">
                  {selectedNode.throughput.toLocaleString()} rows/s
                </span>
              </div>
            )}

            {/* Node ID (read-only) */}
            <div>
              <label
                className={`block text-xs mb-1 ${
                  isDark ? 'text-gray-400' : 'text-gray-500'
                }`}
              >
                ID
              </label>
              <span
                className={`text-xs font-mono break-all ${
                  isDark ? 'text-gray-500' : 'text-gray-400'
                }`}
              >
                {selectedNode.id}
              </span>
            </div>

            {/* Delete button */}
            <button
              onClick={() => removeNode(selectedNode.id)}
              className="flex items-center justify-center gap-2 w-full mt-2 px-3 py-2 rounded-lg text-sm font-medium
                bg-red-500/10 text-red-500 hover:bg-red-500/20 transition-colors"
            >
              <Trash2 size={14} />
              Delete Node
            </button>
          </div>
        ) : (
          <p
            className={`text-sm ${
              isDark ? 'text-gray-500' : 'text-gray-400'
            }`}
          >
            Select a node to edit its properties.
          </p>
        )}
      </div>

      {/* Pipeline stats footer */}
      <div
        className={`p-4 border-t text-xs ${
          isDark
            ? 'border-gray-700 text-gray-500'
            : 'border-gray-200 text-gray-400'
        }`}
      >
        <div className="flex justify-between">
          <span>Nodes: {nodes.length}</span>
          <span>
            Edges: {useStore.getState().edges.length}
          </span>
        </div>
      </div>
    </aside>
  );
}
