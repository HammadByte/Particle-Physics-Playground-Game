// components/StatsPanel.jsx
import React, { useState, useEffect , useRef } from 'react';

const StatsPanel = ({ gameRef }) => {
  const [fps, setFps] = useState(0);
  const frameCountRef = useRef(0);
  const lastTimeRef = useRef(performance.now());

  useEffect(() => {
    const updateFps = () => {
      frameCountRef.current++;
      const now = performance.now();
      const delta = now - lastTimeRef.current;

      if (delta >= 1000) {
        setFps(Math.round((frameCountRef.current * 1000) / delta));
        frameCountRef.current = 0;
        lastTimeRef.current = now;
      }

      requestAnimationFrame(updateFps);
    };

    const animationId = requestAnimationFrame(updateFps);
    return () => cancelAnimationFrame(animationId);
  }, []);

  return (
    <div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl border border-gray-700/50 p-6 shadow-2xl">
      <h2 className="text-2xl font-bold text-cyan-300 mb-6 flex items-center gap-2">
        <span className="text-3xl">📊</span> Statistics
      </h2>

      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-gray-900/50 rounded-xl p-4 border border-gray-700/50">
            <div className="text-sm text-gray-400 mb-1">FPS</div>
            <div className="text-3xl font-bold text-green-400">{fps}</div>
            <div className="text-xs text-gray-500 mt-2">
              {fps > 50 ? 'Excellent' : fps > 30 ? 'Good' : 'Low'}
            </div>
          </div>

          <div className="bg-gray-900/50 rounded-xl p-4 border border-gray-700/50">
            <div className="text-sm text-gray-400 mb-1">Performance</div>
            <div className="text-3xl font-bold text-cyan-400">
              {fps > 50 ? '⚡' : fps > 30 ? '👍' : '🐌'}
            </div>
            <div className="text-xs text-gray-500 mt-2">
              {fps > 50 ? 'Optimal' : fps > 30 ? 'Normal' : 'Slow'}
            </div>
          </div>
        </div>

        <div className="bg-gray-900/50 rounded-xl p-4 border border-gray-700/50">
          <h3 className="text-lg font-semibold text-gray-300 mb-3">Physics Information</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-gray-400">Collision Detection</span>
              <span className="text-cyan-300 font-mono">Quadtree</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-400">Particle System</span>
              <span className="text-green-300 font-mono">Active</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-400">Force Calculation</span>
              <span className="text-yellow-300 font-mono">O(n log n)</span>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-r from-gray-900 to-gray-800 rounded-xl p-4 border border-cyan-500/20">
          <h3 className="text-lg font-semibold text-cyan-300 mb-2">Controls Guide</h3>
          <ul className="text-sm text-gray-300 space-y-2">
            <li className="flex items-center gap-2">
              <span className="text-cyan-400">▶️</span>
              <span>Toggle simulation with the switch</span>
            </li>
            <li className="flex items-center gap-2">
              <span className="text-cyan-400">🖱️</span>
              <span>Move mouse to repel particles</span>
            </li>
            <li className="flex items-center gap-2">
              <span className="text-cyan-400">👆</span>
              <span>Click to create particle explosion</span>
            </li>
            <li className="flex items-center gap-2">
              <span className="text-cyan-400">⚡</span>
              <span>Use Quadtree for better performance</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default StatsPanel;