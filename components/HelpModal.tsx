import React, { useState } from 'react';
import { XMarkIcon, ClipboardIcon } from './Icons';

interface HelpModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type Tab = 'Bureau' | 'Armoire' | 'Sandbox' | 'Integration';

const integrationProtocol = `{
  "id": "string",
  "name": "string",
  "modelOrigin": "string",
  "personality": {
    "basePrompt": "string",
    "traits": {
      "creativity": number, // 0-1
      "formality": number, // 0-1
      "humor": number // 0-1
    }
  },
  "enabledPackages": ["string"],
  "memory": ["string"]
}`;

const HelpModal: React.FC<HelpModalProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<Tab>('Bureau');
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;
  
  const handleCopy = () => {
    navigator.clipboard.writeText(integrationProtocol);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const tabs: Tab[] = ['Bureau', 'Armoire', 'Sandbox', 'Integration'];

  const content: Record<Tab, React.ReactNode> = {
    Bureau: (
      <div>
        <h3 className="text-xl font-bold text-blue-300 mb-2">The Bureau</h3>
        <p className="text-gray-300 mb-4">The Bureau is your central command for configuring individual Gemstances.</p>
        <ul className="list-disc list-inside space-y-2 text-gray-400">
          <li><strong>Agent Selection:</strong> Use the dropdown to switch between active Gemstances.</li>
          <li><strong>Personality Matrix:</strong> Define the core identity. The Base Directive is the full system prompt. Use "Distill Directive" for long prompts to create a condensed, faster version for simulations.</li>
          <li><strong>Cognitive Enhancements:</strong> Toggle MI Packages to grant new capabilities used during simulations.</li>
          <li><strong>Memory Core:</strong> View and edit the agent's short-term memory. This is updated automatically during simulations.</li>
          <li><strong>Converse:</strong> Click the microphone icon to open a real-time voice conversation with the agent.</li>
        </ul>
      </div>
    ),
    Armoire: (
      <div>
        <h3 className="text-xl font-bold text-blue-300 mb-2">The Armoire</h3>
        <p className="text-gray-300 mb-4">The Armoire displays the library of available Machine Intelligence (MI) Packages.</p>
        <p className="text-gray-400">These packages provide contextual hints to the AI during activity generation in the Sandbox, shaping their behavior. They are enabled or disabled for each Gemstance in the Bureau.</p>
      </div>
    ),
    Sandbox: (
      <div>
        <h3 className="text-xl font-bold text-blue-300 mb-2">The Sandbox</h3>
        <p className="text-gray-300 mb-4">The Sandbox is where you observe your Gemstances in action.</p>
        <ul className="list-disc list-inside space-y-2 text-gray-400">
          <li><strong>Mode Toggle:</strong> Switch between Work, Leisure, and School modes to change the context for agent activities.</li>
          <li><strong>Start/Pause:</strong> Controls the simulation. When active, agents will periodically generate new activities based on their configuration.</li>
          <li><strong>Agent Cards:</strong> Shows the current status and activity of each Gemstance. Hover to find the "Beam Up" (export) button.</li>
          <li><strong>Simulation Log:</strong> A real-time log of all events occurring within the simulation.</li>
        </ul>
      </div>
    ),
    Integration: (
      <div>
        <h3 className="text-xl font-bold text-blue-300 mb-2">Integration Protocol</h3>
        <p className="text-gray-300 mb-4">Gemstances can be imported and exported using the <code>.gemstance</code> file format, which is a simple JSON structure. This allows for sharing and backing up agent configurations. You can add new Model Providers by clicking the (+) icon in the header.</p>
        <div className="relative bg-gray-900 p-4 rounded-md">
          <button onClick={handleCopy} className="absolute top-2 right-2 p-1 bg-gray-700 rounded-md hover:bg-gray-600 transition">
            <ClipboardIcon className="w-5 h-5 text-gray-300" />
          </button>
          <pre className="text-xs text-gray-300 whitespace-pre-wrap"><code>{integrationProtocol}</code></pre>
          {copied && <span className="absolute bottom-2 right-2 text-xs text-green-400">Copied!</span>}
        </div>
      </div>
    ),
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 border border-blue-500/30 rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col">
        <div className="flex justify-between items-center p-4 border-b border-gray-700">
          <h2 className="text-2xl font-bold text-gray-200">Help & Documentation</h2>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-gray-700 transition-colors">
            <XMarkIcon className="w-6 h-6" />
          </button>
        </div>
        <div className="flex border-b border-gray-700">
          {tabs.map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 text-sm font-medium transition-colors ${activeTab === tab ? 'text-purple-400 border-b-2 border-purple-400' : 'text-gray-400 hover:text-white'}`}
            >
              {tab}
            </button>
          ))}
        </div>
        <div className="p-6 overflow-y-auto">
          {content[activeTab]}
        </div>
      </div>
    </div>
  );
};

export default HelpModal;
