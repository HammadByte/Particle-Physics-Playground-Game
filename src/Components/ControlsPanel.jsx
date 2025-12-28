// components/ControlsPanel.jsx
import React, { useState } from 'react';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  PlusCircle, 
  Zap, 
  Wind, 
  Maximize2,
  Minimize2,
  Settings,
  Eye,
  EyeOff,
  Cpu,
  Database
} from 'lucide-react';

const ControlsPanel = ({
  particleCount, setParticleCount,
  gravity, setGravity,
  friction, setFriction,
  repulsionForce, setRepulsionForce,
  particleSize, setParticleSize,
  backgroundColor, setBackgroundColor,
  particleColor, setParticleColor,
  connectionColor, setConnectionColor,
  maxConnections, setMaxConnections,
  connectionDistance, setConnectionDistance,
  isRunning, setIsRunning,
  trailEffect, setTrailEffect,
  algorithm, setAlgorithm,
  resetGame, addParticles
}) => {
  const [isExpanded, setIsExpanded] = useState(true);
  const [activeTab, setActiveTab] = useState('physics');

  const colorPresets = [
    { name: 'Cyberpunk', particle: '#00ff9d', connection: '#ff00ff', background: '#0a0a0a' },
    { name: 'Aurora', particle: '#00e0ff', connection: '#9d4edd', background: '#0f172a' },
    { name: 'Solar', particle: '#ff9d00', connection: '#ff0055', background: '#1a1a2e' },
    { name: 'Ocean', particle: '#3b82f6', connection: '#06b6d4', background: '#0c4a6e' },
    { name: 'Forest', particle: '#10b981', connection: '#84cc16', background: '#064e3b' },
  ];

  const applyPreset = (preset) => {
    setParticleColor(preset.particle);
    setConnectionColor(preset.connection);
    setBackgroundColor(preset.background);
  };

  const quickActions = [
    { 
      label: 'Explosion', 
      action: () => addParticles(50),
      icon: <Zap className="w-4 h-4" />,
      color: 'from-yellow-500 to-orange-500'
    },
    { 
      label: 'Tornado', 
      action: () => {
        setGravity(0);
        setFriction(0.99);
        setRepulsionForce(0.5);
      },
      icon: <Wind className="w-4 h-4" />,
      color: 'from-cyan-500 to-blue-500'
    },
    { 
      label: 'Reset', 
      action: resetGame,
      icon: <RotateCcw className="w-4 h-4" />,
      color: 'from-gray-600 to-gray-700'
    },
  ];

  const algorithmInfo = {
    quadtree: {
      name: 'Quadtree',
      complexity: 'O(n log n)',
      description: 'Spatial partitioning for efficient collision detection',
      icon: <Cpu className="w-5 h-5" />
    },
    naive: {
      name: 'Naive',
      complexity: 'O(n²)',
      description: 'Brute force checking all particle pairs',
      icon: <Database className="w-5 h-5" />
    }
  };

  return (
    <div className={`bg-gray-900/90 backdrop-blur-lg rounded-2xl border border-gray-700/50 shadow-2xl overflow-hidden transition-all duration-300 ${isExpanded ? 'lg:w-96' : 'lg:w-16'}`}>
      {/* Header */}
      <div className="bg-gradient-to-r from-gray-800 to-gray-900 p-4 border-b border-gray-700/50">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-r from-cyan-600 to-blue-600 rounded-lg">
              <Settings className="w-5 h-5 text-white" />
            </div>
            {isExpanded && (
              <div>
                <h2 className="text-xl font-bold text-white">Control Panel</h2>
                <p className="text-xs text-gray-400">Physics Simulation Controls</p>
              </div>
            )}
          </div>
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-2 hover:bg-gray-800 rounded-lg transition-colors"
            title={isExpanded ? 'Collapse' : 'Expand'}
          >
            {isExpanded ? <Minimize2 className="w-4 h-4 text-gray-400" /> : <Maximize2 className="w-4 h-4 text-gray-400" />}
          </button>
        </div>
      </div>

      {isExpanded ? (
        <div className="p-4 space-y-6 max-h-[70vh] overflow-y-auto">
          {/* Quick Actions */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Quick Actions</h3>
            <div className="grid grid-cols-3 gap-2">
              {quickActions.map((action, index) => (
                <button
                  key={index}
                  onClick={action.action}
                  className={`bg-gradient-to-r ${action.color} text-white p-3 rounded-xl font-medium transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] flex flex-col items-center gap-1`}
                >
                  {action.icon}
                  <span className="text-xs">{action.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Tab Navigation */}
          <div className="flex space-x-1 bg-gray-800/50 rounded-xl p-1">
            {['physics', 'visual', 'algorithm'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${activeTab === tab ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white' : 'text-gray-400 hover:text-white'}`}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>

          {/* Physics Tab */}
          {activeTab === 'physics' && (
            <div className="space-y-4 animate-fadeIn">
              <div className="space-y-3">
                <ControlSlider
                  label="Particle Count"
                  value={particleCount}
                  onChange={setParticleCount}
                  min="10"
                  max="500"
                  step="1"
                  unit="particles"
                  icon="🔴"
                  color="red"
                />
                <ControlSlider
                  label="Gravity"
                  value={gravity}
                  onChange={setGravity}
                  min="0"
                  max="2"
                  step="0.01"
                  unit="m/s²"
                  icon="⬇️"
                  color="blue"
                />
                <ControlSlider
                  label="Friction"
                  value={friction}
                  onChange={setFriction}
                  min="0.8"
                  max="1"
                  step="0.001"
                  unit="coeff"
                  icon="⏸️"
                  color="purple"
                />
                <ControlSlider
                  label="Repulsion"
                  value={repulsionForce}
                  onChange={setRepulsionForce}
                  min="0"
                  max="10"
                  step="0.1"
                  unit="force"
                  icon="⚡"
                  color="yellow"
                />
              </div>
            </div>
          )}

          {/* Visual Tab */}
          {activeTab === 'visual' && (
            <div className="space-y-4 animate-fadeIn">
              <div className="space-y-3">
                <ControlSlider
                  label="Particle Size"
                  value={particleSize}
                  onChange={setParticleSize}
                  min="1"
                  max="10"
                  step="0.5"
                  unit="px"
                  icon="⏺️"
                  color="cyan"
                />
                <ControlSlider
                  label="Max Connections"
                  value={maxConnections}
                  onChange={setMaxConnections}
                  min="0"
                  max="6"
                  step="1"
                  unit="links"
                  icon="🔗"
                  color="green"
                />
                <ControlSlider
                  label="Connection Distance"
                  value={connectionDistance}
                  onChange={setConnectionDistance}
                  min="50"
                  max="200"
                  step="10"
                  unit="px"
                  icon="📏"
                  color="indigo"
                />
              </div>

              <div className="space-y-3">
                <h4 className="text-sm font-semibold text-gray-400">Color Controls</h4>
                <div className="grid grid-cols-2 gap-3">
                  <ColorPicker
                    label="Particle"
                    value={particleColor}
                    onChange={setParticleColor}
                  />
                  <ColorPicker
                    label="Connection"
                    value={connectionColor}
                    onChange={setConnectionColor}
                  />
                </div>
                <ColorPicker
                  label="Background"
                  value={backgroundColor}
                  onChange={setBackgroundColor}
                  showAlpha={true}
                />
              </div>

              <div className="space-y-3">
                <h4 className="text-sm font-semibold text-gray-400">Color Presets</h4>
                <div className="grid grid-cols-3 gap-2">
                  {colorPresets.map((preset, index) => (
                    <button
                      key={index}
                      onClick={() => applyPreset(preset)}
                      className="group relative overflow-hidden rounded-lg p-3 transition-all hover:scale-[1.02]"
                      style={{ backgroundColor: preset.background }}
                      title={preset.name}
                    >
                      <div className="flex items-center justify-center gap-2">
                        <div 
                          className="w-4 h-4 rounded-full"
                          style={{ backgroundColor: preset.particle }}
                        />
                        <div 
                          className="w-3 h-0.5"
                          style={{ backgroundColor: preset.connection }}
                        />
                      </div>
                      <span className="absolute bottom-1 left-0 right-0 text-[10px] text-white opacity-0 group-hover:opacity-100 transition-opacity">
                        {preset.name}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Algorithm Tab */}
          {activeTab === 'algorithm' && (
            <div className="space-y-4 animate-fadeIn">
              <div className="space-y-4">
                <h4 className="text-sm font-semibold text-gray-400">Algorithm Selection</h4>
                <div className="space-y-3">
                  {Object.entries(algorithmInfo).map(([key, info]) => (
                    <button
                      key={key}
                      onClick={() => setAlgorithm(key)}
                      className={`w-full p-4 rounded-xl border-2 transition-all ${algorithm === key ? 'border-cyan-500 bg-cyan-500/10' : 'border-gray-700 hover:border-gray-600'}`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-lg ${algorithm === key ? 'bg-cyan-500/20 text-cyan-400' : 'bg-gray-800 text-gray-400'}`}>
                            {info.icon}
                          </div>
                          <div className="text-left">
                            <div className="font-semibold text-white">{info.name}</div>
                            <div className="text-sm text-gray-400">{info.complexity}</div>
                          </div>
                        </div>
                        {algorithm === key && (
                          <div className="w-3 h-3 rounded-full bg-green-500 animate-pulse" />
                        )}
                      </div>
                      <p className="text-xs text-gray-500 text-left">{info.description}</p>
                    </button>
                  ))}
                </div>

                <div className="p-4 bg-gray-800/50 rounded-xl">
                  <div className="text-sm text-gray-300 mb-2">Performance Impact:</div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-gray-400">Quadtree:</span>
                      <span className="text-xs text-green-400">High Performance</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-gray-400">Naive:</span>
                      <span className="text-xs text-yellow-400">High Accuracy</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Toggle Switches */}
          <div className="space-y-4 pt-4 border-t border-gray-800">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gray-800 rounded-lg">
                  {isRunning ? (
                    <Pause className="w-4 h-4 text-red-400" />
                  ) : (
                    <Play className="w-4 h-4 text-green-400" />
                  )}
                </div>
                <div>
                  <div className="font-medium text-white">Simulation</div>
                  <div className="text-xs text-gray-400">{isRunning ? 'Running' : 'Paused'}</div>
                </div>
              </div>
              <button
                onClick={() => setIsRunning(!isRunning)}
                className={`relative inline-flex h-7 w-14 items-center rounded-full transition-colors ${isRunning ? 'bg-green-500' : 'bg-red-500'}`}
              >
                <span className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${isRunning ? 'translate-x-8' : 'translate-x-1'}`} />
              </button>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gray-800 rounded-lg">
                  {trailEffect ? (
                    <Eye className="w-4 h-4 text-cyan-400" />
                  ) : (
                    <EyeOff className="w-4 h-4 text-gray-400" />
                  )}
                </div>
                <div>
                  <div className="font-medium text-white">Trail Effect</div>
                  <div className="text-xs text-gray-400">{trailEffect ? 'Enabled' : 'Disabled'}</div>
                </div>
              </div>
              <button
                onClick={() => setTrailEffect(!trailEffect)}
                className={`relative inline-flex h-7 w-14 items-center rounded-full transition-colors ${trailEffect ? 'bg-cyan-500' : 'bg-gray-700'}`}
              >
                <span className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${trailEffect ? 'translate-x-8' : 'translate-x-1'}`} />
              </button>
            </div>
          </div>

          {/* Add Particles Button */}
          <button
            onClick={() => addParticles(25)}
            className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white py-3 rounded-xl font-semibold transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2"
          >
            <PlusCircle className="w-5 h-5" />
            Add 25 Particles
          </button>
        </div>
      ) : (
        // Collapsed View
        <div className="p-3 space-y-4">
          <button
            onClick={() => setIsRunning(!isRunning)}
            className="w-full p-3 rounded-xl bg-gradient-to-r from-gray-800 to-gray-900 hover:from-gray-700 hover:to-gray-800 transition-all"
            title={isRunning ? 'Pause' : 'Play'}
          >
            {isRunning ? (
              <Pause className="w-5 h-5 mx-auto text-red-400" />
            ) : (
              <Play className="w-5 h-5 mx-auto text-green-400" />
            )}
          </button>

          <button
            onClick={resetGame}
            className="w-full p-3 rounded-xl bg-gradient-to-r from-gray-800 to-gray-900 hover:from-gray-700 hover:to-gray-800 transition-all"
            title="Reset"
          >
            <RotateCcw className="w-5 h-5 mx-auto text-gray-400" />
          </button>

          <button
            onClick={() => addParticles(10)}
            className="w-full p-3 rounded-xl bg-gradient-to-r from-gray-800 to-gray-900 hover:from-gray-700 hover:to-gray-800 transition-all"
            title="Add Particles"
          >
            <PlusCircle className="w-5 h-5 mx-auto text-blue-400" />
          </button>

          <div className="pt-4 border-t border-gray-800">
            <button
              onClick={() => setTrailEffect(!trailEffect)}
              className="w-full p-3 rounded-xl bg-gradient-to-r from-gray-800 to-gray-900 hover:from-gray-700 hover:to-gray-800 transition-all"
              title={trailEffect ? 'Disable Trail' : 'Enable Trail'}
            >
              {trailEffect ? (
                <Eye className="w-5 h-5 mx-auto text-cyan-400" />
              ) : (
                <EyeOff className="w-5 h-5 mx-auto text-gray-400" />
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

// Reusable Control Slider Component
const ControlSlider = ({ label, value, onChange, min, max, step, unit, icon, color }) => {
  const colorClasses = {
    red: 'from-red-500 to-pink-500',
    blue: 'from-blue-500 to-cyan-500',
    purple: 'from-purple-500 to-pink-500',
    yellow: 'from-yellow-500 to-orange-500',
    cyan: 'from-cyan-500 to-blue-500',
    green: 'from-green-500 to-emerald-500',
    indigo: 'from-indigo-500 to-purple-500',
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-sm">{icon}</span>
          <span className="text-sm font-medium text-gray-300">{label}</span>
        </div>
        <span className="text-sm font-bold bg-gradient-to-r bg-clip-text text-transparent bg-white">
          {typeof value === 'number' ? value.toFixed(step < 1 ? 2 : 0) : value} {unit}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className={`w-full h-2 bg-gradient-to-r ${colorClasses[color]} rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:shadow-lg`}
      />
      <div className="flex justify-between text-xs text-gray-500">
        <span>{min}</span>
        <span>{max}</span>
      </div>
    </div>
  );
};

// Reusable Color Picker Component
const ColorPicker = ({ label, value, onChange, showAlpha = false }) => {
  return (
    <div className="space-y-2">
      <label className="text-xs font-medium text-gray-400">{label}</label>
      <div className="flex items-center gap-3">
        <input
          type="color"
          value={showAlpha ? value.slice(0, 7) : value}
          onChange={(e) => onChange(showAlpha ? e.target.value + 'ff' : e.target.value)}
          className="w-10 h-10 cursor-pointer rounded-lg border-2 border-gray-700 hover:border-gray-600 transition-colors"
          title={`Pick ${label} color`}
        />
        <div className="flex-1">
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-sm font-mono text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
            placeholder="#000000"
          />
        </div>
        <div 
          className="w-10 h-10 rounded-lg border-2 border-gray-700"
          style={{ backgroundColor: value }}
        />
      </div>
    </div>
  );
};

export default ControlsPanel;