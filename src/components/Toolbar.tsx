import React, { useRef } from 'react';
import {
  Undo2,
  Redo2,
  Sun,
  Moon,
  ZoomIn,
  ZoomOut,
  Download,
  Upload,
  Play,
  Trash2,
  Maximize2,
} from 'lucide-react';
import { useStore } from '../store';

export function Toolbar() {
  const {
    theme,
    zoom,
    historyIndex,
    history,
    setTheme,
    setZoom,
    setOffset,
    undo,
    redo,
    exportPipeline,
    importPipeline,
    clearAll,
    simulateFlow,
  } = useStore();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const isDark = theme === 'dark';

  const handleExport = () => {
    const json = exportPipeline();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'pipeline.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target?.result as string;
      if (text) importPipeline(text);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleResetView = () => {
    setZoom(1);
    setOffset({ x: 0, y: 0 });
  };

  const canUndo = historyIndex > 0;
  const canRedo = historyIndex < history.length - 1;

  return (
    <header
      className={`flex items-center justify-between px-4 py-2 border-b ${
        isDark
          ? 'bg-gray-800/90 border-gray-700 backdrop-blur-sm'
          : 'bg-white/90 border-gray-200 backdrop-blur-sm'
      }`}
    >
      {/* Logo / Title */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
            <rect width="28" height="28" rx="6" fill="#3b82f6" />
            <path
              d="M7 10 L14 7 L21 10 L14 13 Z"
              fill="#93c5fd"
              stroke="#ffffff"
              strokeWidth="0.5"
            />
            <path
              d="M7 14 L14 11 L21 14 L14 17 Z"
              fill="#60a5fa"
              stroke="#ffffff"
              strokeWidth="0.5"
            />
            <path
              d="M7 18 L14 15 L21 18 L14 21 Z"
              fill="#3b82f6"
              stroke="#ffffff"
              strokeWidth="0.5"
            />
          </svg>
          <span className="text-lg font-bold tracking-tight">
            DataFlow <span className="text-blue-500">Viz</span>
          </span>
        </div>
      </div>

      {/* Center toolbar actions */}
      <div className="flex items-center gap-1">
        {/* Undo / Redo */}
        <ToolbarButton
          icon={<Undo2 size={16} />}
          label="Undo"
          onClick={undo}
          disabled={!canUndo}
          isDark={isDark}
        />
        <ToolbarButton
          icon={<Redo2 size={16} />}
          label="Redo"
          onClick={redo}
          disabled={!canRedo}
          isDark={isDark}
        />

        <ToolbarDivider isDark={isDark} />

        {/* Zoom */}
        <ToolbarButton
          icon={<ZoomOut size={16} />}
          label="Zoom Out"
          onClick={() => setZoom(zoom - 0.15)}
          isDark={isDark}
        />
        <span
          className={`text-xs font-mono px-2 min-w-[3rem] text-center ${
            isDark ? 'text-gray-400' : 'text-gray-500'
          }`}
        >
          {Math.round(zoom * 100)}%
        </span>
        <ToolbarButton
          icon={<ZoomIn size={16} />}
          label="Zoom In"
          onClick={() => setZoom(zoom + 0.15)}
          isDark={isDark}
        />
        <ToolbarButton
          icon={<Maximize2 size={16} />}
          label="Reset View"
          onClick={handleResetView}
          isDark={isDark}
        />

        <ToolbarDivider isDark={isDark} />

        {/* Import / Export */}
        <ToolbarButton
          icon={<Upload size={16} />}
          label="Import"
          onClick={handleImport}
          isDark={isDark}
        />
        <ToolbarButton
          icon={<Download size={16} />}
          label="Export"
          onClick={handleExport}
          isDark={isDark}
        />

        <ToolbarDivider isDark={isDark} />

        {/* Simulate */}
        <button
          onClick={simulateFlow}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium
            bg-blue-600 text-white hover:bg-blue-500 active:bg-blue-700 transition-colors"
          title="Simulate Pipeline"
        >
          <Play size={14} fill="white" />
          Simulate
        </button>

        {/* Clear */}
        <ToolbarButton
          icon={<Trash2 size={16} />}
          label="Clear All"
          onClick={clearAll}
          isDark={isDark}
          danger
        />
      </div>

      {/* Right side: theme toggle */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => setTheme(isDark ? 'light' : 'dark')}
          className={`p-2 rounded-lg transition-colors ${
            isDark
              ? 'hover:bg-gray-700 text-yellow-400'
              : 'hover:bg-gray-100 text-gray-600'
          }`}
          title={`Switch to ${isDark ? 'light' : 'dark'} mode`}
        >
          {isDark ? <Sun size={18} /> : <Moon size={18} />}
        </button>
      </div>

      {/* Hidden file input for import */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".json"
        onChange={handleFileChange}
        className="hidden"
      />
    </header>
  );
}

// ---- Sub-components ----

function ToolbarButton({
  icon,
  label,
  onClick,
  isDark,
  disabled,
  danger,
}: {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  isDark: boolean;
  disabled?: boolean;
  danger?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      title={label}
      className={`p-2 rounded-lg transition-colors ${
        disabled
          ? 'opacity-30 cursor-not-allowed'
          : danger
          ? isDark
            ? 'hover:bg-red-900/40 text-red-400'
            : 'hover:bg-red-50 text-red-500'
          : isDark
          ? 'hover:bg-gray-700 text-gray-300'
          : 'hover:bg-gray-100 text-gray-600'
      }`}
    >
      {icon}
    </button>
  );
}

function ToolbarDivider({ isDark }: { isDark: boolean }) {
  return (
    <div
      className={`w-px h-5 mx-1 ${isDark ? 'bg-gray-700' : 'bg-gray-200'}`}
    />
  );
}
