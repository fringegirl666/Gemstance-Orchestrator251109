import React, { useState } from 'react';
import { Agent } from '../types';
import { ArrowDownTrayIcon } from './Icons';
import AsciiArt from './AsciiArt';

interface AgentCardProps {
  agent: Agent;
  borderColor: string;
  onExport: (agentId: string) => void;
  onSelect: (agentId: string) => void;
  onAddPackage: (agentId: string, packageId: string) => void;
  onMagnifyAvatar: (avatar: {src: string, name: string}) => void;
}

const statusColors = {
  Idle: 'bg-gray-500',
  Active: 'bg-green-500',
  Error: 'bg-red-500',
};

const AgentCard: React.FC<AgentCardProps> = ({ agent, borderColor, onExport, onSelect, onAddPackage, onMagnifyAvatar }) => {
  const [isDragOver, setIsDragOver] = useState(false);

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation(); // Prevent card's onClick from firing on drop
    setIsDragOver(false);
    const packageId = e.dataTransfer.getData('application/mi-package');
    if (packageId) {
      onAddPackage(agent.id, packageId);
    }
  };
  
  return (
    <div 
      onClick={() => onSelect(agent.id)}
      onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
      onDragLeave={() => setIsDragOver(false)}
      onDrop={handleDrop}
      className={`group relative bg-gray-800/60 border ${isDragOver ? 'border-purple-500 border-2 shadow-lg shadow-purple-500/20' : borderColor} rounded-lg p-4 transition-all duration-200 hover:scale-105 hover:bg-gray-800/80 cursor-pointer`}
    >
      <div className="flex items-center space-x-3">
        <div 
          className="w-12 h-12 bg-gray-900 rounded-md overflow-hidden flex items-center justify-center transition-transform hover:scale-110"
          onClick={(e) => {
            e.stopPropagation();
            onMagnifyAvatar({ src: agent.avatar, name: agent.name });
          }}
        >
          <AsciiArt 
            src={agent.avatar} 
            alt={`${agent.name}'s avatar`} 
            charWidth={24}
            className="font-mono text-[4px] leading-none text-blue-300"
          />
        </div>
        <div>
          <h3 className="font-bold text-lg text-gray-100">{agent.name}</h3>
          <p className="text-xs text-gray-400">{agent.modelOrigin}</p>
        </div>
      </div>
      <div className="mt-3 flex items-center space-x-2">
        <div className={`w-3 h-3 rounded-full ${statusColors[agent.status]} ${agent.status === 'Active' ? 'animate-pulse' : ''}`} />
        <p className="text-sm text-gray-300 truncate" title={agent.currentActivity}>{agent.currentActivity}</p>
      </div>
      <button 
        onClick={(e) => {
          e.stopPropagation();
          onExport(agent.id)
        }}
        className="absolute top-2 right-2 p-1.5 bg-gray-700/50 rounded-full text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity duration-200 hover:bg-purple-600 hover:text-white"
        aria-label={`Export ${agent.name}`}
      >
        <ArrowDownTrayIcon className="w-4 h-4" />
      </button>
    </div>
  );
};

export default AgentCard;
