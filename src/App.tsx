import React from 'react';
import { Canvas } from './components/Canvas';
import { Toolbar } from './components/Toolbar';
import { Sidebar } from './components/Sidebar';
import { MiniMap } from './components/MiniMap';
import { useStore } from './store';

export default function App() {
  const { theme } = useStore();

  return (
    <div
      className={`h-screen flex flex-col ${
        theme === 'dark' ? 'dark bg-gray-900 text-gray-100' : 'bg-gray-50 text-gray-900'
      }`}
    >
      <Toolbar />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <main className="flex-1 relative">
          <Canvas />
          <MiniMap />
        </main>
      </div>
    </div>
  );
}
