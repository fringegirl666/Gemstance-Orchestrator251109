import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Agent, SandboxMode, ConversationEntry, ModelInfo, SymposiumConversationEntry } from './types';
import { INITIAL_AGENTS, MI_PACKAGES, INITIAL_MODEL_INFO_DATA } from './constants';
import * as geminiService from './services/geminiService';

import Header from './components/Header';
import Armoire from './components/Armoire';
import Bureau from './components/Bureau';
import Sandbox from './components/Sandbox';
import HelpModal from './components/HelpModal';
import OnboardingWizard from './components/OnboardingWizard';
import ConverseModal from './components/ConverseModal';
import ModelInfoModal from './components/ModelInfoModal';
import AddModelModal from './components/AddModelModal';
import Symposium from './components/Symposium';
import AvatarDetailModal from './components/AvatarDetailModal';
import { InformationCircleIcon, UserGroupIcon } from './components/Icons';

type View = 'bureau' | 'sandbox' | 'symposium';


const App: React.FC = () => {
  const [agents, setAgents] = useState<Agent[]>(INITIAL_AGENTS);
  const [modelInfos, setModelInfos] = useState<ModelInfo[]>(INITIAL_MODEL_INFO_DATA);
  const [selectedAgentId, setSelectedAgentId] = useState<string | null>(agents[0]?.id || null);
  const [isSimulating, setIsSimulating] = useState(false);
  const [sandboxMode, setSandboxMode] = useState<SandboxMode>('work');
  const [simulationLog, setSimulationLog] = useState<string[]>(['[--:--:--] Orchestrator Initialized.']);
  
  const [isHelpModalOpen, setIsHelpModalOpen] = useState(false);
  const [isOnboardingWizardOpen, setIsOnboardingWizardOpen] = useState(false);
  const [isConverseModalOpen, setIsConverseModalOpen] = useState(false);
  const [isAddModelModalOpen, setIsAddModelModalOpen] = useState(false);
  const [selectedModelInfo, setSelectedModelInfo] = useState<ModelInfo | null>(null);
  
  const [activeView, setActiveView] = useState<View>('symposium');
  const [isArmoireOpen, setIsArmoireOpen] = useState(false);
  
  const [magnifiedAvatar, setMagnifiedAvatar] = useState<{src: string, name: string} | null>(null);

  // Symposium State
  const [symposiumParticipants, setSymposiumParticipants] = useState<string[]>(() => agents.map(a => a.id));
  const [symposiumHistory, setSymposiumHistory] = useState<SymposiumConversationEntry[]>([]);

  const simulationIntervalRef = useRef<number | null>(null);
  
  const log = useCallback((message: string) => {
    const timestamp = new Date().toLocaleTimeString('en-US', { hour12: false });
    setSimulationLog(prev => [...prev.slice(-99), `[${timestamp}] ${message}`]);
  }, []);

  const runSimulationTick = useCallback(async () => {
      const agentsToUpdate = agents.filter(() => Math.random() > 0.5);
      if (agentsToUpdate.length === 0 && agents.length > 0) {
          agentsToUpdate.push(agents[Math.floor(Math.random() * agents.length)]);
      }

      for (const agent of agentsToUpdate) {
        try {
          setAgents(prev => prev.map(a => a.id === agent.id ? { ...a, status: 'Active' } : a));
          const newActivity = await geminiService.updateAgentActivity(agent, sandboxMode);
          
          setAgents(prev => prev.map(a => a.id === agent.id ? { 
            ...a, 
            status: 'Idle',
            currentActivity: newActivity,
            memory: [...a.memory.slice(-19), newActivity]
          } : a));
          log(`${agent.name}: ${newActivity}`);

          // Autonomous Interjection Logic
          if (symposiumParticipants.includes(agent.id)) {
            if (Math.random() < 0.15) { // 15% chance to interject per tick
              const interjection = await geminiService.generateAutonomousInterjection(
                {...agent, currentActivity: newActivity}, // give it the latest activity
                symposiumHistory
              );
              if (interjection && interjection !== 'NO_COMMENT') {
                const agentEntry: SymposiumConversationEntry = {
                  speaker: 'agent',
                  text: interjection,
                  timestamp: new Date().toISOString(),
                  agentId: agent.id,
                  agentName: agent.name,
                  agentAvatar: agent.avatar,
                };
                setSymposiumHistory(prev => [...prev, agentEntry]);
                log(`${agent.name} interjected in the Symposium.`);
              }
            }
          }

        } catch (error) {
          console.error(error);
          const errorMessage = `Error updating ${agent.name}.`;
          log(errorMessage);
          setAgents(prev => prev.map(a => a.id === agent.id ? { ...a, status: 'Error', currentActivity: errorMessage } : a));
        }
      }
    }, [agents, sandboxMode, log, symposiumParticipants, symposiumHistory]);


  useEffect(() => {
    if (isSimulating) {
      log('Simulation started.');
      simulationIntervalRef.current = window.setInterval(runSimulationTick, 10000);
    } else {
      if (simulationIntervalRef.current) {
        clearInterval(simulationIntervalRef.current);
        simulationIntervalRef.current = null;
        log('Simulation paused.');
      }
    }
    return () => {
      if (simulationIntervalRef.current) {
        clearInterval(simulationIntervalRef.current);
      }
    };
  }, [isSimulating, runSimulationTick, log]);
  
  const handleUpdateAgent = (agentId: string, updates: Partial<Agent> | { property: string; value: any }) => {
    setAgents(prev => prev.map(agent => {
        if (agent.id === agentId) {
            if ('property' in updates) { // Handle nested updates
                const { property, value } = updates;
                const keys = property.split('.');
                const newAgent = JSON.parse(JSON.stringify(agent));
                let current = newAgent;
                for(let i = 0; i < keys.length - 1; i++) {
                    current = current[keys[i]];
                }
                current[keys[keys.length - 1]] = value;
                return newAgent;
            }
            return { ...agent, ...updates };
        }
        return agent;
    }));
  };
  
  const handleCreateAgentFromWizard = (data: Omit<Agent, 'id' | 'avatar' | 'status' | 'currentActivity' | 'conversationHistory' | 'enabledPackages' >) => {
    const newAgent: Agent = {
      ...data,
      id: `${data.name.toLowerCase().replace(/\s/g, '-')}-${Date.now()}`,
      avatar: `https://api.dicebear.com/7.x/bottts/svg?seed=${data.name}`,
      status: 'Idle',
      currentActivity: 'Newly created.',
      enabledPackages: [],
      conversationHistory: [],
    };
    setAgents(prev => [...prev, newAgent]);
    setSelectedAgentId(newAgent.id);
    setSymposiumParticipants(prev => [...prev, newAgent.id]); // Also add to symposium
    log(`New Gemstance created: ${newAgent.name}`);
    setIsOnboardingWizardOpen(false);
  };
  
  const handleSelectAgent = (agentId: string | null) => {
    setSelectedAgentId(agentId);
  };

  const handleSelectAgentAndSwitchView = (agentId: string) => {
    setSelectedAgentId(agentId);
    setActiveView('bureau');
  };

  const handleAddPackageToAgent = (agentId: string, packageId: string) => {
    setAgents(prev => prev.map(agent => {
      if (agent.id === agentId) {
        const pkgName = MI_PACKAGES.find(p => p.id === packageId)?.name || 'Unknown Package';
        if (agent.enabledPackages.includes(packageId)) {
          log(`${agent.name} already has ${pkgName}.`);
          return agent;
        }
        log(`Added ${pkgName} to ${agent.name}.`);
        return {
          ...agent,
          enabledPackages: [...agent.enabledPackages, packageId]
        };
      }
      return agent;
    }));
  };

  const handleCreateAgent = () => setIsOnboardingWizardOpen(true);

  const handleImportAgent = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const imported = JSON.parse(e.target?.result as string);
        // Basic validation
        if (imported.id && imported.name && imported.personality) {
          const newAgent: Agent = {
            status: 'Idle',
            currentActivity: 'Imported.',
            conversationHistory: [],
            distilledDirective: null,
            enabledPackages: [],
            ...imported,
            avatar: `https://api.dicebear.com/7.x/bottts/svg?seed=${imported.name}`,
          };
          setAgents(prev => {
            const existing = prev.find(a => a.id === newAgent.id);
            if(existing) {
              log(`Updated Gemstance via import: ${newAgent.name}`);
              return prev.map(a => a.id === newAgent.id ? newAgent : a);
            }
            log(`Imported new Gemstance: ${newAgent.name}`);
            return [...prev, newAgent];
          });
          setSelectedAgentId(newAgent.id);
        } else {
          throw new Error('Invalid .gemstance file structure.');
        }
      } catch (error) {
        log(`Error importing file: ${error instanceof Error ? error.message : 'Unknown error'}`);
        console.error(error);
      }
    };
    reader.readAsText(file);
  };
  
  const handleExportAgent = (agentId: string) => {
    const agent = agents.find(a => a.id === agentId);
    if (agent) {
      const dataStr = JSON.stringify(agent, null, 2);
      const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
      
      const linkElement = document.createElement('a');
      linkElement.setAttribute('href', dataUri);
      linkElement.setAttribute('download', `${agent.name}.gemstance`);
      linkElement.click();
      log(`Exported Gemstance: ${agent.name}`);
    }
  };

  const handleDistillDirective = async (agentId: string) => {
    const agent = agents.find(a => a.id === agentId);
    if(agent && agent.personality.basePrompt) {
      log(`Distilling directive for ${agent.name}...`);
      try {
        const distilled = await geminiService.distillDirective(agent.personality.basePrompt);
        handleUpdateAgent(agentId, { property: 'personality.distilledDirective', value: distilled });
        log(`Directive distilled for ${agent.name}.`);
      } catch (error) {
        log(`Error distilling directive for ${agent.name}.`);
        console.error(error);
      }
    }
  };
  
  const handleSaveConversation = (agentId: string, history: ConversationEntry[]) => {
    const newHistory = [...(agents.find(a => a.id === agentId)?.conversationHistory || []), ...history];
    handleUpdateAgent(agentId, { conversationHistory: newHistory });
    log(`Saved conversation with ${agents.find(a => a.id === agentId)?.name}.`);
  };

  const handleOpenModelInfo = (modelName: string) => {
    const modelData = modelInfos.find(m => m.name === modelName);
    if (modelData) {
      setSelectedModelInfo(modelData);
    }
  };
  
  const handleAddModel = (newModelData: Omit<ModelInfo, 'logo'>) => {
    if (modelInfos.some(m => m.name.toLowerCase() === newModelData.name.toLowerCase())) {
        log(`Error: A model provider named '${newModelData.name}' already exists.`);
        return;
    }
    setModelInfos(prev => [...prev, newModelData]);
    setIsAddModelModalOpen(false);
    log(`New model provider integrated: ${newModelData.name}`);
  };

  const handleSendMessageToSymposium = async (message: string) => {
    const userEntry: SymposiumConversationEntry = {
      speaker: 'user',
      text: message,
      timestamp: new Date().toISOString(),
    };
    setSymposiumHistory(prev => [...prev, userEntry]);

    const participatingAgents = agents.filter(a => symposiumParticipants.includes(a.id));
    if (participatingAgents.length === 0) return;

    try {
      const responses = await geminiService.generateSymposiumResponse(participatingAgents, [...symposiumHistory, userEntry], message);
      const agentEntries: SymposiumConversationEntry[] = responses.map(res => {
        const agent = agents.find(a => a.id === res.agentId);
        return {
          speaker: 'agent',
          text: res.text,
          timestamp: new Date().toISOString(),
          agentId: res.agentId,
          agentName: agent?.name || 'Unknown Agent',
          agentAvatar: agent?.avatar || '',
        }
      });
      setSymposiumHistory(prev => [...prev, ...agentEntries]);

    } catch (error) {
       const errorEntry: SymposiumConversationEntry = {
          speaker: 'agent',
          text: "An error occurred while orchestrating the response.",
          timestamp: new Date().toISOString(),
          agentName: 'System',
       };
       setSymposiumHistory(prev => [...prev, errorEntry]);
    }
  };

  const handleMagnifyAvatar = (avatar: {src: string, name: string}) => {
    setMagnifiedAvatar(avatar);
  };

  const selectedAgent = agents.find(a => a.id === selectedAgentId) || null;
  const agentForConverseModal = isConverseModalOpen ? selectedAgent : null;

  const NavTabs = () => (
    <div className="border-b border-gray-700 mb-4">
      <nav className="-mb-px flex space-x-6" aria-label="Tabs">
         <button
          onClick={() => setActiveView('symposium')}
          className={`flex items-center space-x-2 whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm transition-colors ${
            activeView === 'symposium'
              ? 'border-purple-500 text-purple-400'
              : 'border-transparent text-gray-400 hover:text-gray-200 hover:border-gray-500'
          }`}
        >
          <UserGroupIcon className="w-5 h-5" />
          <span>Symposium</span>
        </button>
        <button
          onClick={() => setActiveView('bureau')}
          className={`whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm transition-colors ${
            activeView === 'bureau'
              ? 'border-purple-500 text-purple-400'
              : 'border-transparent text-gray-400 hover:text-gray-200 hover:border-gray-500'
          }`}
        >
          Bureau
        </button>
        <button
          onClick={() => setActiveView('sandbox')}
          className={`whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm transition-colors ${
            activeView === 'sandbox'
              ? 'border-purple-500 text-purple-400'
              : 'border-transparent text-gray-400 hover:text-gray-200 hover:border-gray-500'
          }`}
        >
          Sandbox
        </button>
      </nav>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-900 text-gray-200 flex flex-col">
      <Header 
        modelInfos={modelInfos} 
        onToggleArmoire={() => setIsArmoireOpen(prev => !prev)} 
        onOpenModelInfo={handleOpenModelInfo}
        onAddModel={() => setIsAddModelModalOpen(true)}
      />
      <Armoire isOpen={isArmoireOpen} onClose={() => setIsArmoireOpen(false)} />
      
      {isArmoireOpen && <div onClick={() => setIsArmoireOpen(false)} className="fixed inset-0 bg-black/50 z-20 lg:hidden" />}

      <main className={`container mx-auto p-4 flex-grow flex flex-col transition-all duration-300 ease-in-out ${isArmoireOpen ? 'lg:ml-72' : ''}`}>
        <NavTabs />
        <div className="flex-grow flex flex-col">
          {activeView === 'symposium' && (
            <Symposium
              allAgents={agents}
              participants={symposiumParticipants}
              history={symposiumHistory}
              onSetParticipants={setSymposiumParticipants}
              onSendMessage={handleSendMessageToSymposium}
              onMagnifyAvatar={handleMagnifyAvatar}
            />
          )}
          {activeView === 'bureau' && (
            <Bureau
              agents={agents}
              selectedAgent={selectedAgent}
              onUpdateAgent={handleUpdateAgent}
              onSelectAgent={handleSelectAgent}
              onCreateAgent={handleCreateAgent}
              onImportAgent={handleImportAgent}
              onDistillDirective={handleDistillDirective}
              onOpenConverseModal={() => setIsConverseModalOpen(true)}
              onMagnifyAvatar={handleMagnifyAvatar}
            />
          )}
          {activeView === 'sandbox' && (
            <Sandbox
              agents={agents}
              modelInfos={modelInfos}
              isSimulating={isSimulating}
              sandboxMode={sandboxMode}
              simulationLog={simulationLog}
              onToggleSimulation={() => setIsSimulating(prev => !prev)}
              onSetSandboxMode={setSandboxMode}
              onExportAgent={handleExportAgent}
              onSelectAgent={handleSelectAgentAndSwitchView}
              onAddPackageToAgent={handleAddPackageToAgent}
              onMagnifyAvatar={handleMagnifyAvatar}
            />
          )}
        </div>
      </main>
      
      <HelpModal isOpen={isHelpModalOpen} onClose={() => setIsHelpModalOpen(false)} />
      <OnboardingWizard isOpen={isOnboardingWizardOpen} modelInfos={modelInfos} onClose={() => setIsOnboardingWizardOpen(false)} onComplete={handleCreateAgentFromWizard} />
      <ConverseModal isOpen={isConverseModalOpen} onClose={() => setIsConverseModalOpen(false)} agent={agentForConverseModal} onSaveConversation={handleSaveConversation} onMagnifyAvatar={handleMagnifyAvatar} />
      <ModelInfoModal isOpen={!!selectedModelInfo} onClose={() => setSelectedModelInfo(null)} modelInfo={selectedModelInfo} />
      <AddModelModal isOpen={isAddModelModalOpen} onClose={() => setIsAddModelModalOpen(false)} onAddModel={handleAddModel} />
      <AvatarDetailModal avatar={magnifiedAvatar} onClose={() => setMagnifiedAvatar(null)} />
      
      <button 
        onClick={() => setIsHelpModalOpen(true)} 
        className="fixed bottom-4 right-4 bg-purple-600 hover:bg-purple-700 text-white p-3 rounded-full shadow-lg transition-transform hover:scale-110"
        aria-label="Open Help"
      >
        <InformationCircleIcon className="w-6 h-6" />
      </button>
    </div>
  );
};

export default App;