// App.jsx
import React, { useState, useRef, useEffect } from 'react';
import GameCanvas from './components/GameCanvas';
import ControlsPanel from './components/ControlsPanel';
import StatsPanel from './components/StatsPanel';
import './styles/animations.css';

const App = () => {
  const [particleCount, setParticleCount] = useState(150);
  const [gravity, setGravity] = useState(0.5);
  const [friction, setFriction] = useState(0.97);
  const [repulsionForce, setRepulsionForce] = useState(2);
  const [particleSize, setParticleSize] = useState(4);
  const [backgroundColor, setBackgroundColor] = useState('#0f172a');
  const [particleColor, setParticleColor] = useState('#3b82f6');
  const [connectionColor, setConnectionColor] = useState('#60a5fa');
  const [maxConnections, setMaxConnections] = useState(3);
  const [connectionDistance, setConnectionDistance] = useState(100);
  const [isRunning, setIsRunning] = useState(true);
  const [trailEffect, setTrailEffect] = useState(true);
  const [algorithm, setAlgorithm] = useState('quadtree'); // 'naive' or 'quadtree'

  const gameRef = useRef();

  const resetGame = () => {
    if (gameRef.current) {
      gameRef.current.reset();
    }
  };

  const addParticles = (count) => {
    if (gameRef.current) {
      gameRef.current.addParticles(count);
      setParticleCount(prev => prev + count);
    }
  };

  useEffect(() => {
    // Prevent context menu on canvas for better UX
    const preventContextMenu = (e) => {
      if (e.target.tagName === 'CANVAS') {
        e.preventDefault();
      }
    };
    
    document.addEventListener('contextmenu', preventContextMenu);
    return () => document.removeEventListener('contextmenu', preventContextMenu);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-950 text-white p-4 md:p-6">
      <header className="text-center mb-8">
        <h1 className="text-4xl md:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-blue-500 mb-2">
          Particle Physics Playground
        </h1>
        <p className="text-gray-300">Interactive particle simulation with physics algorithms</p>
      </header>

      <div className="flex flex-col lg:flex-row gap-6">
        <div className="lg:w-2/3">
          <div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl border border-gray-700/50 shadow-2xl overflow-hidden">
            <GameCanvas
              ref={gameRef}
              particleCount={particleCount}
              gravity={gravity}
              friction={friction}
              repulsionForce={repulsionForce}
              particleSize={particleSize}
              backgroundColor={backgroundColor}
              particleColor={particleColor}
              connectionColor={connectionColor}
              maxConnections={maxConnections}
              connectionDistance={connectionDistance}
              isRunning={isRunning}
              trailEffect={trailEffect}
              algorithm={algorithm}
            />
          </div>
        </div>

        <div className="lg:w-1/3 space-y-6">
          <ControlsPanel
            particleCount={particleCount}
            setParticleCount={setParticleCount}
            gravity={gravity}
            setGravity={setGravity}
            friction={friction}
            setFriction={setFriction}
            repulsionForce={repulsionForce}
            setRepulsionForce={setRepulsionForce}
            particleSize={particleSize}
            setParticleSize={setParticleSize}
            backgroundColor={backgroundColor}
            setBackgroundColor={setBackgroundColor}
            particleColor={particleColor}
            setParticleColor={setParticleColor}
            connectionColor={connectionColor}
            setConnectionColor={setConnectionColor}
            maxConnections={maxConnections}
            setMaxConnections={setMaxConnections}
            connectionDistance={connectionDistance}
            setConnectionDistance={setConnectionDistance}
            isRunning={isRunning}
            setIsRunning={setIsRunning}
            trailEffect={trailEffect}
            setTrailEffect={setTrailEffect}
            algorithm={algorithm}
            setAlgorithm={setAlgorithm}
            resetGame={resetGame}
            addParticles={addParticles}
          />

          <StatsPanel gameRef={gameRef} />
        </div>
      </div>
    </div>
  );
};

export default App;