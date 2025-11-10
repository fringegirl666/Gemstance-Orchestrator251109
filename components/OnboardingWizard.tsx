import React, { useState } from 'react';
import { Agent, ModelInfo } from '../types';
import { distillMemoryFromTranscript } from '../services/geminiService';
import { XMarkIcon } from './Icons';

interface OnboardingWizardProps {
  isOpen: boolean;
  modelInfos: ModelInfo[];
  onClose: () => void;
  onComplete: (agentData: Omit<Agent, 'id' | 'avatar' | 'status' | 'currentActivity' | 'conversationHistory' | 'enabledPackages' >) => void;
}

const OnboardingWizard: React.FC<OnboardingWizardProps> = ({ isOpen, modelInfos, onClose, onComplete }) => {
    const [step, setStep] = useState(1);
    const [isLoading, setIsLoading] = useState(false);
    const [basePrompt, setBasePrompt] = useState('');
    const [transcript, setTranscript] = useState('');
    const [memories, setMemories] = useState<string[]>([]);
    const [name, setName] = useState('');
    const [modelOrigin, setModelOrigin] = useState<string>(modelInfos[0]?.name || '');
    const [traits, setTraits] = useState({ creativity: 0.5, formality: 0.5, humor: 0.5 });
    
    if (!isOpen) return null;

    const handleDistillMemories = async () => {
        if (!transcript) return;
        setIsLoading(true);
        try {
            const extractedMemories = await distillMemoryFromTranscript(transcript);
            setMemories(extractedMemories);
        } catch (error) {
            alert('Failed to extract memories. Please check your API key and try again.');
        }
        setIsLoading(false);
    };

    const handleFinish = () => {
        if (!name || !basePrompt) {
            alert("Name and Base Directive are required.");
            return;
        }
        onComplete({
            name,
            modelOrigin,
            personality: {
                basePrompt,
                distilledDirective: null,
                traits,
            },
            memory: memories,
        });
        resetState();
    };

    const resetState = () => {
        setStep(1);
        setBasePrompt('');
        setTranscript('');
        setMemories([]);
        setName('');
        setModelOrigin(modelInfos[0]?.name || '');
        setTraits({ creativity: 0.5, formality: 0.5, humor: 0.5 });
    }

    const handleClose = () => {
        resetState();
        onClose();
    }

    const handleNext = () => {
      setStep(s => Math.min(3, s + 1));
    }

    const handleBack = () => {
      setStep(s => Math.max(1, s - 1));
    }
    
    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-gray-800 border border-blue-500/30 rounded-lg shadow-xl w-full max-w-2xl">
                <div className="flex justify-between items-center p-4 border-b border-gray-700">
                    <h2 className="text-2xl font-bold text-gray-200">New Gemstance Wizard (Step {step}/3)</h2>
                    <button onClick={handleClose} className="p-1 rounded-full hover:bg-gray-700 transition-colors"><XMarkIcon className="w-6 h-6" /></button>
                </div>
                
                <div className="p-6">
                    {step === 1 && (
                        <div>
                            <h3 className="text-lg font-semibold text-blue-300 mb-2">1. Define Base Directive</h3>
                            <p className="text-sm text-gray-400 mb-4">Paste the core system instructions for your new agent.</p>
                            <textarea value={basePrompt} onChange={e => setBasePrompt(e.target.value)} rows={10} className="w-full bg-gray-900 border border-gray-600 rounded-md p-2 text-sm text-gray-300 focus:ring-2 focus:ring-purple-500 focus:outline-none" placeholder="e.g., You are a helpful assistant..."></textarea>
                        </div>
                    )}

                    {step === 2 && (
                        <div>
                            <h3 className="text-lg font-semibold text-blue-300 mb-2">2. Extract Memories (Optional)</h3>
                            <p className="text-sm text-gray-400 mb-4">Paste a conversation transcript to automatically extract key memories.</p>
                            <textarea value={transcript} onChange={e => setTranscript(e.target.value)} rows={8} className="w-full bg-gray-900 border border-gray-600 rounded-md p-2 text-sm text-gray-300 focus:ring-2 focus:ring-purple-500 focus:outline-none" placeholder="User: Hi there! Agent: Hello! ..."></textarea>
                            <button onClick={handleDistillMemories} disabled={isLoading || !transcript} className="mt-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 text-white font-bold py-2 px-4 rounded-md transition-colors">{isLoading ? "Extracting..." : "Extract Memories"}</button>
                            {memories.length > 0 && <div className="mt-4 text-sm text-green-300 bg-green-900/50 p-3 rounded-md">Extracted {memories.length} memories.</div>}
                        </div>
                    )}
                    
                    {step === 3 && (
                        <div className="space-y-4">
                            <h3 className="text-lg font-semibold text-blue-300">3. Final Configuration</h3>
                            <div>
                                <label className="block text-sm font-medium text-gray-400">Name</label>
                                <input type="text" value={name} onChange={e => setName(e.target.value)} className="w-full mt-1 bg-gray-900 border border-gray-600 rounded-md p-2 text-gray-300 focus:ring-2 focus:ring-purple-500 focus:outline-none" />
                            </div>
                             <div>
                                <label className="block text-sm font-medium text-gray-400">Model Origin</label>
                                <select value={modelOrigin} onChange={e => setModelOrigin(e.target.value)} className="w-full mt-1 bg-gray-900 border border-gray-600 rounded-md p-2 text-gray-300 focus:ring-2 focus:ring-purple-500 focus:outline-none">
                                    {modelInfos.map(model => (
                                        <option key={model.name} value={model.name}>{model.name}</option>
                                    ))}
                                </select>
                            </div>
                            {Object.entries(traits).map(([trait, value]) => (
                                <div key={trait}>
                                    <label className="capitalize text-sm font-medium text-gray-400">{trait}</label>
                                    <div className="flex items-center space-x-2">
                                        <input type="range" min="0" max="1" step="0.1" value={value} onChange={e => setTraits(t => ({...t, [trait]: parseFloat(e.target.value)}))} className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-purple-500"/>
                                        <span className="text-sm text-gray-300 w-8 text-right">{(value as number).toFixed(1)}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div className="flex justify-between p-4 border-t border-gray-700">
                    <button onClick={handleBack} disabled={step === 1} className="bg-gray-600 hover:bg-gray-500 disabled:opacity-50 text-white font-bold py-2 px-4 rounded-md transition-colors">Back</button>
                    {step < 3 && <button onClick={handleNext} className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-4 rounded-md transition-colors">Next</button>}
                    {step === 3 && <button onClick={handleFinish} className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-md transition-colors">Finish</button>}
                </div>
            </div>
        </div>
    );
};

export default OnboardingWizard;
