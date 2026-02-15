import { create } from 'zustand';
import { v4 as uuid } from 'uuid';

export interface Position {
  x: number;
  y: number;
}

export interface PipelineNode {
  id: string;
  type: 'source' | 'transform' | 'filter' | 'sink' | 'merge' | 'split';
  label: string;
  position: Position;
  config: Record<string, any>;
  status: 'idle' | 'running' | 'success' | 'error';
  throughput?: number;
}

export interface Edge {
  id: string;
  source: string;
  target: string;
  animated: boolean;
  label?: string;
}

interface HistoryEntry {
  nodes: PipelineNode[];
  edges: Edge[];
}

interface PipelineStore {
  nodes: PipelineNode[];
  edges: Edge[];
  selectedNodeId: string | null;
  theme: 'dark' | 'light';
  zoom: number;
  offset: Position;
  history: HistoryEntry[];
  historyIndex: number;
  connectingFrom: string | null;

  addNode: (type: PipelineNode['type'], position: Position) => void;
  removeNode: (id: string) => void;
  updateNode: (id: string, updates: Partial<PipelineNode>) => void;
  moveNode: (id: string, position: Position) => void;
  selectNode: (id: string | null) => void;
  addEdge: (source: string, target: string) => void;
  removeEdge: (id: string) => void;
  setTheme: (theme: 'dark' | 'light') => void;
  setZoom: (zoom: number) => void;
  setOffset: (offset: Position) => void;
  setConnectingFrom: (id: string | null) => void;
  undo: () => void;
  redo: () => void;
  pushHistory: () => void;
  exportPipeline: () => string;
  importPipeline: (json: string) => void;
  clearAll: () => void;
  simulateFlow: () => void;
}

const NODE_LABELS: Record<string, string> = {
  source: 'Data Source',
  transform: 'Transform',
  filter: 'Filter',
  sink: 'Output Sink',
  merge: 'Merge',
  split: 'Split',
};

export const NODE_COLORS: Record<string, string> = {
  source: '#3b82f6',
  transform: '#8b5cf6',
  filter: '#f59e0b',
  sink: '#10b981',
  merge: '#ec4899',
  split: '#06b6d4',
};

export const STATUS_COLORS: Record<string, string> = {
  idle: '#94a3b8',
  running: '#facc15',
  success: '#22c55e',
  error: '#ef4444',
};

export const useStore = create<PipelineStore>((set, get) => ({
  nodes: [],
  edges: [],
  selectedNodeId: null,
  theme: 'dark',
  zoom: 1,
  offset: { x: 0, y: 0 },
  history: [{ nodes: [], edges: [] }],
  historyIndex: 0,
  connectingFrom: null,

  addNode: (type, position) => {
    const node: PipelineNode = {
      id: uuid(),
      type,
      label: NODE_LABELS[type] || type,
      position,
      config: {},
      status: 'idle',
    };
    set((state) => {
      const newNodes = [...state.nodes, node];
      const newHistory = [
        ...state.history.slice(0, state.historyIndex + 1),
        { nodes: newNodes, edges: state.edges },
      ];
      return {
        nodes: newNodes,
        history: newHistory,
        historyIndex: newHistory.length - 1,
      };
    });
  },

  removeNode: (id) =>
    set((state) => {
      const newNodes = state.nodes.filter((n) => n.id !== id);
      const newEdges = state.edges.filter(
        (e) => e.source !== id && e.target !== id
      );
      const newHistory = [
        ...state.history.slice(0, state.historyIndex + 1),
        { nodes: newNodes, edges: newEdges },
      ];
      return {
        nodes: newNodes,
        edges: newEdges,
        selectedNodeId: state.selectedNodeId === id ? null : state.selectedNodeId,
        history: newHistory,
        historyIndex: newHistory.length - 1,
      };
    }),

  updateNode: (id, updates) =>
    set((state) => ({
      nodes: state.nodes.map((n) => (n.id === id ? { ...n, ...updates } : n)),
    })),

  moveNode: (id, position) =>
    set((state) => ({
      nodes: state.nodes.map((n) =>
        n.id === id ? { ...n, position } : n
      ),
    })),

  selectNode: (id) => set({ selectedNodeId: id }),

  addEdge: (source, target) => {
    if (source === target) return;
    set((state) => {
      const exists = state.edges.some(
        (e) => e.source === source && e.target === target
      );
      if (exists) return state;
      const newEdges = [
        ...state.edges,
        { id: uuid(), source, target, animated: true },
      ];
      const newHistory = [
        ...state.history.slice(0, state.historyIndex + 1),
        { nodes: state.nodes, edges: newEdges },
      ];
      return {
        edges: newEdges,
        history: newHistory,
        historyIndex: newHistory.length - 1,
      };
    });
  },

  removeEdge: (id) =>
    set((state) => {
      const newEdges = state.edges.filter((e) => e.id !== id);
      return { edges: newEdges };
    }),

  setTheme: (theme) => set({ theme }),
  setZoom: (zoom) => set({ zoom: Math.max(0.1, Math.min(3, zoom)) }),
  setOffset: (offset) => set({ offset }),
  setConnectingFrom: (id) => set({ connectingFrom: id }),

  pushHistory: () =>
    set((state) => {
      const newHistory = [
        ...state.history.slice(0, state.historyIndex + 1),
        { nodes: state.nodes, edges: state.edges },
      ];
      return { history: newHistory, historyIndex: newHistory.length - 1 };
    }),

  undo: () =>
    set((state) => {
      if (state.historyIndex <= 0) return state;
      const newIndex = state.historyIndex - 1;
      const entry = state.history[newIndex];
      return {
        nodes: entry.nodes,
        edges: entry.edges,
        historyIndex: newIndex,
      };
    }),

  redo: () =>
    set((state) => {
      if (state.historyIndex >= state.history.length - 1) return state;
      const newIndex = state.historyIndex + 1;
      const entry = state.history[newIndex];
      return {
        nodes: entry.nodes,
        edges: entry.edges,
        historyIndex: newIndex,
      };
    }),

  exportPipeline: () => {
    const { nodes, edges } = get();
    return JSON.stringify({ nodes, edges }, null, 2);
  },

  importPipeline: (json) => {
    try {
      const data = JSON.parse(json);
      if (data.nodes && data.edges) {
        set({
          nodes: data.nodes,
          edges: data.edges,
          selectedNodeId: null,
        });
      }
    } catch (e) {
      console.error('Invalid pipeline JSON:', e);
    }
  },

  clearAll: () =>
    set({
      nodes: [],
      edges: [],
      selectedNodeId: null,
      history: [{ nodes: [], edges: [] }],
      historyIndex: 0,
    }),

  simulateFlow: () => {
    const { nodes } = get();
    // Reset all nodes to idle first
    set((state) => ({
      nodes: state.nodes.map((n) => ({ ...n, status: 'idle' as const, throughput: undefined })),
    }));

    // Simulate data flowing through pipeline node by node
    nodes.forEach((node, i) => {
      setTimeout(() => {
        set((state) => ({
          nodes: state.nodes.map((n) =>
            n.id === node.id
              ? {
                  ...n,
                  status: 'running' as const,
                  throughput: Math.floor(Math.random() * 5000) + 500,
                }
              : n
          ),
        }));
        // Transition to success after processing
        setTimeout(() => {
          set((state) => ({
            nodes: state.nodes.map((n) =>
              n.id === node.id
                ? {
                    ...n,
                    status:
                      Math.random() > 0.9
                        ? ('error' as const)
                        : ('success' as const),
                  }
                : n
            ),
          }));
        }, 1200 + Math.random() * 800);
      }, i * 600);
    });
  },
}));
