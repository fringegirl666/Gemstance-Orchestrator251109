import React, { useRef, useEffect } from 'react';
import { Agent, SandboxMode, ModelInfo } from '../types';
import AgentCard from './AgentCard';
import { PlayIcon, PauseIcon } from './Icons';

interface SandboxProps {
  agents: Agent[];
  modelInfos: ModelInfo[];
  isSimulating: boolean;
  sandboxMode: SandboxMode;
  simulationLog: string[];
  onToggleSimulation: () => void;
  onSetSandboxMode: (mode: SandboxMode) => void;
  onExportAgent: (agentId: string) => void;
  onSelectAgent: (agentId: string) => void;
  onAddPackageToAgent: (agentId: string, packageId: string) => void;
  onMagnifyAvatar: (avatar: {src: string, name: string}) => void;
}

const Sandbox: React.FC<SandboxProps> = ({
  agents,
  modelInfos,
  isSimulating,
  sandboxMode,
  simulationLog,
  onToggleSimulation,
  onSetSandboxMode,
  onExportAgent,
  onSelectAgent,
  onAddPackageToAgent,
  onMagnifyAvatar,
}) => {
  const logContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (logContainerRef.current) {
      logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
    }
  }, [simulationLog]);

  const modes: SandboxMode[] = ['work', 'leisure', 'school'];

  return (
    <div className="bg-gray-800/60 border border-blue-500/20 rounded-lg p-6 space-y-4">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <h2 className="text-xl font-semibold text-blue-300">Simulation Sandbox</h2>
        <div className="flex items-center space-x-2">
          <div className="flex space-x-1 bg-gray-700 p-1 rounded-md">
            {modes.map(mode => (
              <button
                key={mode}
                onClick={() => onSetSandboxMode(mode)}
                className={`px-3 py-1 text-sm rounded-md transition-colors ${sandboxMode === mode ? 'bg-purple-600 text-white' : 'hover:bg-gray-600 text-gray-300'}`}
              >
                {mode.charAt(0).toUpperCase() + mode.slice(1)}
              </button>
            ))}
          </div>
          <button
            onClick={onToggleSimulation}
            className={`flex items-center space-x-2 text-white font-bold py-2 px-4 rounded-md transition-colors ${isSimulating ? 'bg-red-600 hover:bg-red-700' : 'bg-green-600 hover:bg-green-700'}`}
          >
            {isSimulating ? <PauseIcon className="w-5 h-5" /> : <PlayIcon className="w-5 h-5" />}
            <span>{isSimulating ? 'Pause' : 'Start'}</span>
          </button>
        </div>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-4 gap-4">
        {agents.map(agent => {
          const modelInfo = modelInfos.find(m => m.name === agent.modelOrigin);
          const borderColor = modelInfo ? modelInfo.borderColor : 'border-gray-500';
          return (
            <AgentCard 
              key={agent.id} 
              agent={agent} 
              borderColor={borderColor}
              onExport={onExportAgent}
              onSelect={onSelectAgent}
              onAddPackage={onAddPackageToAgent}
              onMagnifyAvatar={onMagnifyAvatar}
            />
          );
        })}
      </div>

      <div>
        <h3 className="text-md font-semibold text-gray-300 mb-2">Simulation Log</h3>
        <div ref={logContainerRef} className="bg-gray-900/70 p-3 rounded-md h-48 overflow-y-auto text-xs font-mono text-gray-400 border border-gray-700">
          {simulationLog.map((log, index) => (
            <p key={index} className="whitespace-pre-wrap">{log}</p>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Sandbox;
