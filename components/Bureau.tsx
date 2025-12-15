import React, { useState, useRef, ChangeEvent } from 'react';
import { Agent, ConversationEntry } from '../types';
import { MI_PACKAGES } from '../constants';
import * as geminiService from '../services/geminiService';
import ToggleSwitch from './ToggleSwitch';
import AsciiArt from './AsciiArt';
import { 
    PlusIcon, ArrowUpTrayIcon, MicrophoneIcon, 
    CpuChipIcon, ChatBubbleLeftRightIcon, BeakerIcon, SpeakerWaveIcon, PhotoIcon,
    UserCircleIcon, ClipboardIcon, ArrowDownTrayIcon
} from './Icons';

interface BureauProps {
  agents: Agent[];
  selectedAgent: Agent | null;
  onUpdateAgent: (agentId: string, updates: Partial<Agent> | { property: string; value: any }) => void;
  onSelectAgent: (agentId: string | null) => void;
  onCreateAgent: () => void;
  onImportAgent: (file: File) => void;
  onDistillDirective: (agentId: string) => Promise<void>;
  onOpenConverseModal: (agentId: string) => void;
  onMagnifyAvatar: (avatar: {src: string, name: string}) => void;
}

type BureauTab = 'matrix' | 'chat' | 'reasoning' | 'voice' | 'imaging';

const Bureau: React.FC<BureauProps> = ({
  agents,
  selectedAgent,
  onUpdateAgent,
  onSelectAgent,
  onCreateAgent,
  onImportAgent,
  onDistillDirective,
  onOpenConverseModal,
  onMagnifyAvatar,
}) => {
  const [isDistilling, setIsDistilling] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [activeTab, setActiveTab] = useState<BureauTab>('matrix');

  // State for new features
  const [chatMessage, setChatMessage] = useState('');
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [reasoningPrompt, setReasoningPrompt] = useState('');
  const [reasoningResponse, setReasoningResponse] = useState('');
  const [isReasoningLoading, setIsReasoningLoading] = useState(false);
  const [ttsText, setTtsText] = useState('');
  const [ttsVoice, setTtsVoice] = useState('Zephyr');
  const [isTtsLoading, setIsTtsLoading] = useState(false);
  const [imagePrompt, setImagePrompt] = useState('');
  const [generatedImage, setGeneratedImage] = useState('');
  const [isImageLoading, setIsImageLoading] = useState(false);
  const [generatedAscii, setGeneratedAscii] = useState('');
  const [isCopied, setIsCopied] = useState(false);
  
  const conversationEndRef = useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    conversationEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [selectedAgent?.conversationHistory]);

  const handleFileImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onImportAgent(file);
    }
  };

  const handleDistillClick = async () => {
    if (!selectedAgent) return;
    setIsDistilling(true);
    await onDistillDirective(selectedAgent.id);
    setIsDistilling(false);
  };
  
  const handleTraitChange = (trait: 'creativity' | 'formality' | 'humor', value: number) => {
    if(!selectedAgent) return;
    const updatedTraits = { ...selectedAgent.personality.traits, [trait]: value };
    onUpdateAgent(selectedAgent.id, { property: 'personality.traits', value: updatedTraits });
  };
  
  const handlePackageToggle = (packageId: string, enabled: boolean) => {
    if (!selectedAgent) return;
    const updatedPackages = enabled 
      ? [...selectedAgent.enabledPackages, packageId]
      : selectedAgent.enabledPackages.filter(id => id !== packageId);
    onUpdateAgent(selectedAgent.id, { enabledPackages: updatedPackages });
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    if (!selectedAgent || activeTab !== 'matrix') return;
    const packageId = e.dataTransfer.getData('application/mi-package');
    if (packageId && !selectedAgent.enabledPackages.includes(packageId)) {
      handlePackageToggle(packageId, true);
    }
  };
  
  const handleSendChatMessage = async () => {
    if (!chatMessage.trim() || !selectedAgent) return;

    const userEntry: ConversationEntry = { speaker: 'user', text: chatMessage, timestamp: new Date().toISOString() };
    const newHistory = [...selectedAgent.conversationHistory, userEntry];
    onUpdateAgent(selectedAgent.id, { conversationHistory: newHistory });
    setChatMessage('');
    setIsChatLoading(true);

    try {
      const responseText = await geminiService.generateChatResponse(selectedAgent, newHistory, chatMessage);
      const agentEntry: ConversationEntry = { speaker: 'agent', text: responseText, timestamp: new Date().toISOString() };
      onUpdateAgent(selectedAgent.id, { conversationHistory: [...newHistory, agentEntry] });
    } catch (error) {
      const errorEntry: ConversationEntry = { speaker: 'agent', text: "Sorry, I couldn't get a response.", timestamp: new Date().toISOString() };
      onUpdateAgent(selectedAgent.id, { conversationHistory: [...newHistory, errorEntry] });
    } finally {
      setIsChatLoading(false);
    }
  };

  const handlePerformReasoning = async () => {
    if (!reasoningPrompt.trim() || !selectedAgent) return;
    setIsReasoningLoading(true);
    setReasoningResponse('');
    try {
      const response = await geminiService.performComplexReasoning(selectedAgent, reasoningPrompt);
      setReasoningResponse(response);
    } catch (error) {
      setReasoningResponse("An error occurred while processing the request.");
    } finally {
      setIsReasoningLoading(false);
    }
  };

  const handleGenerateSpeech = async () => {
    if (!ttsText.trim()) return;
    setIsTtsLoading(true);
    try {
      await geminiService.generateAndPlaySpeech(ttsText, ttsVoice);
    } catch (error) {
      alert("Failed to generate speech.");
    } finally {
      setIsTtsLoading(false);
    }
  };
  
  const handleGenerateImage = async () => {
    if (!imagePrompt.trim()) return;
    setIsImageLoading(true);
    setGeneratedImage('');
    setGeneratedAscii('');
    try {
      const imageUrl = await geminiService.generateImage(imagePrompt);
      setGeneratedImage(imageUrl);
    } catch (error) {
      alert("Failed to generate image.");
    } finally {
      setIsImageLoading(false);
    }
  };

  const handleSetAsAvatar = () => {
    if (!selectedAgent || !generatedImage) return;
    onUpdateAgent(selectedAgent.id, { avatar: generatedImage });
  };

  const handleCopyAscii = () => {
    if (!generatedAscii) return;
    navigator.clipboard.writeText(generatedAscii);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };
  
  const handleDownloadImage = () => {
    if (!generatedImage || !selectedAgent) return;
    const link = document.createElement('a');
    link.href = generatedImage;
    link.download = `${selectedAgent.name.replace(/\s+/g, '_').toLowerCase()}-avatar.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (!selectedAgent) {
    return (
      <div className="bg-gray-800/60 border border-blue-500/20 rounded-lg p-6 flex-grow flex flex-col items-center justify-center text-center">
        <h2 className="text-2xl font-bold text-blue-300">No Gemstance Selected</h2>
        <p className="text-gray-400 mt-2">Select a Gemstance from the dropdown or create a new one to begin.</p>
        <div className="flex space-x-4 mt-6">
          <select
            onChange={(e) => onSelectAgent(e.target.value)}
            value=""
            className="bg-gray-700 border border-gray-600 rounded-md py-2 px-4 text-white focus:ring-2 focus:ring-purple-500 focus:outline-none"
          >
            <option value="" disabled>Select a Gemstance...</option>
            {agents.map(agent => (
              <option key={agent.id} value={agent.id}>{agent.name}</option>
            ))}
          </select>
          <button onClick={onCreateAgent} className="flex items-center space-x-2 bg-purple-600 hover:bg-purple-700 transition-colors text-white font-bold py-2 px-4 rounded-md">
            <PlusIcon className="w-5 h-5" />
            <span>New Gemstance</span>
          </button>
        </div>
      </div>
    );
  }

  const { id, name, personality, enabledPackages, memory, conversationHistory } = selectedAgent;
  
  const TabButton = ({ tab, label, icon: Icon }: { tab: BureauTab, label: string, icon: React.FC<{className?: string}> }) => (
    <button
      onClick={() => setActiveTab(tab)}
      className={`flex items-center space-x-2 whitespace-nowrap py-3 px-4 border-b-2 font-medium text-sm transition-colors ${
        activeTab === tab
          ? 'border-purple-500 text-purple-400'
          : 'border-transparent text-gray-400 hover:text-gray-200 hover:border-gray-500'
      }`}
    >
      <Icon className="w-5 h-5" />
      <span>{label}</span>
    </button>
  );

  return (
    <div className="bg-gray-800/60 border border-blue-500/20 rounded-lg flex-grow flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-blue-500/20 flex justify-between items-start">
        <div className="flex items-center space-x-4">
          <div
            className="w-16 h-16 bg-gray-900 rounded-md overflow-hidden flex-shrink-0 flex items-center justify-center cursor-pointer transition-transform hover:scale-110"
            onClick={() => onMagnifyAvatar({ src: selectedAgent.avatar, name: selectedAgent.name })}
          >
            <AsciiArt
              src={selectedAgent.avatar}
              alt={`${selectedAgent.name}'s avatar`}
              charWidth={32}
              className="font-mono text-[4px] leading-none text-blue-300"
            />
          </div>
          <div>
            <select
              value={id}
              onChange={(e) => onSelectAgent(e.target.value)}
              className="bg-gray-700 border border-gray-600 rounded-md py-2 px-4 text-white focus:ring-2 focus:ring-purple-500 focus:outline-none"
            >
              {agents.map(agent => (
                <option key={agent.id} value={agent.id}>{agent.name}</option>
              ))}
            </select>
            <input
              type="text"
              value={name}
              onChange={(e) => onUpdateAgent(id, { name: e.target.value })}
              className="text-2xl font-bold text-blue-300 bg-transparent border-b-2 border-transparent focus:border-purple-500 focus:outline-none mt-1 block"
            />
          </div>
        </div>
        <div className="flex space-x-2">
          <button onClick={onCreateAgent} className="p-2 bg-gray-700 hover:bg-gray-600 rounded-md transition-colors" aria-label="New Gemstance"><PlusIcon className="w-5 h-5 text-gray-300" /></button>
          <button onClick={handleFileImportClick} className="p-2 bg-gray-700 hover:bg-gray-600 rounded-md transition-colors" aria-label="Import Gemstance"><ArrowUpTrayIcon className="w-5 h-5 text-gray-300" /></button>
          <input type="file" ref={fileInputRef} onChange={handleFileChange} accept=".gemstance" className="hidden" />
          <button onClick={() => onOpenConverseModal(id)} className="p-2 bg-blue-600 hover:bg-blue-700 rounded-md transition-colors" aria-label="Converse with Gemstance"><MicrophoneIcon className="w-5 h-5 text-white" /></button>
        </div>
      </div>
      
      {/* Tabs */}
      <div className="border-b border-blue-500/20 px-2">
          <nav className="-mb-px flex space-x-2" aria-label="Tabs">
              <TabButton tab="matrix" label="Matrix" icon={CpuChipIcon} />
              <TabButton tab="chat" label="Chat" icon={ChatBubbleLeftRightIcon} />
              <TabButton tab="reasoning" label="Cognitive Core" icon={BeakerIcon} />
              <TabButton tab="voice" label="Voice Synthesis" icon={SpeakerWaveIcon} />
              <TabButton tab="imaging" label="Imaging" icon={PhotoIcon} />
          </nav>
      </div>

      {/* Tab Content */}
      <div className="p-6 flex-grow overflow-y-auto">
        <div 
          onDragOver={(e) => { e.preventDefault(); if(activeTab==='matrix') setIsDragOver(true); }}
          onDragLeave={() => setIsDragOver(false)}
          onDrop={handleDrop}
          className={`h-full transition-all duration-200 ${isDragOver ? 'outline-dashed outline-2 outline-purple-500 rounded-md' : ''}`}
        >
        {activeTab === 'matrix' && (
            <div className="space-y-6">
                {/* Personality Matrix */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-200">Personality Matrix</h3>
                  <div className="bg-gray-900/50 p-4 rounded-md border border-gray-700">
                      <label htmlFor="baseDirective" className="block text-sm font-medium text-gray-400">Base Directive</label>
                      <textarea id="baseDirective" value={personality.basePrompt} onChange={(e) => onUpdateAgent(id, { property: 'personality', value: { ...personality, basePrompt: e.target.value, distilledDirective: null } })} rows={6} className="w-full mt-1 bg-gray-800 border border-gray-600 rounded-md p-2 text-sm text-gray-300 focus:ring-2 focus:ring-purple-500 focus:outline-none"/>
                      {personality.basePrompt.length > 500 && (
                          <button onClick={handleDistillClick} disabled={isDistilling} className="mt-2 text-sm bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 disabled:cursor-not-allowed text-white font-bold py-1 px-3 rounded-md transition-colors">
                              {isDistilling ? 'Distilling...' : 'Distill Directive'}
                          </button>
                      )}
                      {personality.distilledDirective && <div className="mt-2 text-xs text-green-400 bg-green-900/50 p-2 rounded-md">Distilled directive is active. Editing the base directive will clear it.</div>}
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {Object.entries(personality.traits).map(([trait, value]) => (
                      <div key={trait} className="bg-gray-900/50 p-4 rounded-md border border-gray-700">
                          <label className="capitalize text-sm font-medium text-gray-400">{trait}</label>
                          <div className="flex items-center space-x-2">
                              <input type="range" min="0" max="1" step="0.1" value={value as number} onChange={e => handleTraitChange(trait as any, parseFloat(e.target.value))} className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-purple-500"/>
                              <span className="text-sm text-gray-300 w-8 text-right">{(value as number).toFixed(1)}</span>
                          </div>
                      </div>
                      ))}
                  </div>
                </div>
                {/* Cognitive Enhancements */}
                <div className="space-y-2">
                  <h3 className="text-lg font-semibold text-gray-200">Cognitive Enhancements (Drag from Armoire)</h3>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {MI_PACKAGES.map(pkg => (
                      <div key={pkg.id} className="bg-gray-900/50 p-3 rounded-md border border-gray-700 flex items-center justify-between">
                        <span className="text-sm text-gray-300">{pkg.name}</span>
                        <ToggleSwitch enabled={enabledPackages.includes(pkg.id)} onChange={enabled => handlePackageToggle(pkg.id, enabled)} />
                      </div>
                    ))}
                  </div>
                </div>
                {/* Memory Core */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-200">Memory Core</h3>
                   <textarea value={memory.join('\n')} onChange={(e) => onUpdateAgent(id, { memory: e.target.value.split('\n') })} rows={5} className="w-full mt-1 bg-gray-900/50 border border-gray-700 rounded-md p-2 text-sm text-gray-300 focus:ring-2 focus:ring-purple-500 focus:outline-none"/>
                </div>
            </div>
        )}
        {activeTab === 'chat' && (
            <div className="flex flex-col h-full">
                <div className="flex-grow overflow-y-auto pr-2 space-y-4">
                    {conversationHistory.map((entry, index) => (
                        <div key={index} className={`flex items-end gap-2 ${entry.speaker === 'user' ? 'flex-row-reverse' : ''}`}>
                             <div className={`p-3 rounded-lg max-w-lg ${entry.speaker === 'user' ? 'bg-blue-800 text-blue-100' : 'bg-purple-800 text-purple-100'}`}>
                                {entry.text}
                            </div>
                        </div>
                    ))}
                    {isChatLoading && (
                        <div className="flex items-end gap-2">
                             <div className="p-3 rounded-lg max-w-lg bg-purple-800 text-purple-100">
                                <span className="animate-pulse">...</span>
                            </div>
                        </div>
                    )}
                    <div ref={conversationEndRef} />
                </div>
                <div className="mt-4 flex gap-2">
                    <input type="text" value={chatMessage} onChange={e => setChatMessage(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSendChatMessage()} placeholder="Type a message..." disabled={isChatLoading} className="flex-grow bg-gray-900/50 border border-gray-700 rounded-md p-2 text-sm text-gray-300 focus:ring-2 focus:ring-purple-500 focus:outline-none disabled:opacity-50" />
                    <button onClick={handleSendChatMessage} disabled={isChatLoading} className="bg-purple-600 hover:bg-purple-700 disabled:bg-purple-800 text-white font-bold py-2 px-4 rounded-md transition-colors">Send</button>
                </div>
            </div>
        )}
        {activeTab === 'reasoning' && (
             <div className="flex flex-col h-full space-y-4">
                <h3 className="text-lg font-semibold text-gray-200">Cognitive Core Access</h3>
                <p className="text-sm text-gray-400">Submit a complex query for the agent to process using its high-level reasoning model ({`gemini-2.5-pro`}).</p>
                <textarea value={reasoningPrompt} onChange={e => setReasoningPrompt(e.target.value)} rows={8} className="w-full bg-gray-900/50 border border-gray-700 rounded-md p-2 text-sm text-gray-300 focus:ring-2 focus:ring-purple-500 focus:outline-none" placeholder="Enter a complex prompt or problem..."></textarea>
                <button onClick={handlePerformReasoning} disabled={isReasoningLoading} className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 text-white font-bold py-2 px-4 rounded-md transition-colors self-start">{isReasoningLoading ? 'Processing...' : 'Execute Task'}</button>
                {reasoningResponse && (
                    <div className="bg-gray-900/50 border border-gray-700 rounded-md p-4 text-sm text-gray-300 overflow-y-auto flex-grow"><pre className="whitespace-pre-wrap font-sans">{reasoningResponse}</pre></div>
                )}
            </div>
        )}
        {activeTab === 'voice' && (
            <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-200">Voice Synthesis Studio</h3>
                <p className="text-sm text-gray-400">Generate speech from text using the agent's voice synthesis module.</p>
                <textarea value={ttsText} onChange={e => setTtsText(e.target.value)} rows={6} className="w-full bg-gray-900/50 border border-gray-700 rounded-md p-2 text-sm text-gray-300 focus:ring-2 focus:ring-purple-500 focus:outline-none" placeholder="Enter text to synthesize..."></textarea>
                <div>
                    <label className="block text-sm font-medium text-gray-400">Voice</label>
                    <select value={ttsVoice} onChange={e => setTtsVoice(e.target.value)} className="w-full md:w-1/3 mt-1 bg-gray-900 border border-gray-600 rounded-md p-2 text-gray-300 focus:ring-2 focus:ring-purple-500 focus:outline-none">
                        <option>Zephyr</option><option>Puck</option><option>Charon</option><option>Kore</option><option>Fenrir</option>
                    </select>
                </div>
                <button onClick={handleGenerateSpeech} disabled={isTtsLoading} className="bg-green-600 hover:bg-green-700 disabled:bg-green-800 text-white font-bold py-2 px-4 rounded-md transition-colors">{isTtsLoading ? 'Generating...' : 'Generate & Play'}</button>
            </div>
        )}
        {activeTab === 'imaging' && (
            <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-200">Imaging Studio</h3>
                 <p className="text-sm text-gray-400">Generate an image from a text prompt using {`imagen-4.0-generate-001`}. It will be rendered in glorious ASCII.</p>
                <div className="flex gap-2">
                    <input type="text" value={imagePrompt} onChange={e => setImagePrompt(e.target.value)} placeholder="A robot holding a red skateboard..." className="flex-grow bg-gray-900/50 border border-gray-700 rounded-md p-2 text-sm text-gray-300 focus:ring-2 focus:ring-purple-500 focus:outline-none disabled:opacity-50" />
                    <button onClick={handleGenerateImage} disabled={isImageLoading} className="bg-pink-600 hover:bg-pink-700 disabled:bg-pink-800 text-white font-bold py-2 px-4 rounded-md transition-colors">{isImageLoading ? 'Generating...' : 'Generate'}</button>
                </div>
                {generatedImage && !isImageLoading && (
                    <div className="flex items-center justify-center gap-2 mt-2">
                        <button onClick={handleSetAsAvatar} className="flex items-center gap-2 text-sm bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-3 rounded-md transition-colors">
                            <UserCircleIcon className="w-5 h-5" />
                            Set as Avatar
                        </button>
                        <button onClick={handleCopyAscii} className="flex items-center gap-2 text-sm bg-gray-600 hover:bg-gray-500 text-white font-bold py-2 px-3 rounded-md transition-colors">
                            <ClipboardIcon className="w-5 h-5" />
                            {isCopied ? 'Copied!' : 'Copy ASCII'}
                        </button>
                        <button onClick={handleDownloadImage} className="flex items-center gap-2 text-sm bg-gray-600 hover:bg-gray-500 text-white font-bold py-2 px-3 rounded-md transition-colors">
                            <ArrowDownTrayIcon className="w-5 h-5" />
                            Download Image
                        </button>
                    </div>
                )}
                <div 
                  className="mt-4 w-full aspect-square bg-gray-900/50 border border-gray-700 rounded-md flex items-center justify-center p-2 cursor-pointer transition-transform hover:scale-105"
                  onClick={() => { if(generatedImage) { onMagnifyAvatar({ src: generatedImage, name: `${selectedAgent.name}'s new portrait` }); }}}
                >
                    {isImageLoading && <span className="text-gray-400 animate-pulse">Generating ASCII art...</span>}
                    {generatedImage && (
                       <AsciiArt 
                         src={generatedImage} 
                         alt={imagePrompt} 
                         charWidth={120}
                         onAsciiGenerated={setGeneratedAscii}
                         className="font-mono text-[6px] leading-none text-pink-300 w-full h-full flex items-center justify-center overflow-hidden"
                       />
                    )}
                    {!isImageLoading && !generatedImage && <span className="text-gray-500">Image will appear here</span>}
                </div>
            </div>
        )}
        </div>
      </div>
    </div>
  );
};

export default Bureau;
