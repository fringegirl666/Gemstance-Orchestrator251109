import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality, Blob } from "@google/genai";
import { Agent, ConversationEntry } from '../types';
import { XMarkIcon } from './Icons';
import AsciiArt from './AsciiArt';
import { decode, decodeAudioData, encode } from '../services/geminiService';

interface ConverseModalProps {
  isOpen: boolean;
  onClose: () => void;
  agent: Agent | null;
  onSaveConversation: (agentId: string, history: ConversationEntry[]) => void;
  onMagnifyAvatar: (avatar: {src: string, name: string}) => void;
}

// Robust type definition for the live session object by deriving it from the SDK
type LiveSession = Awaited<ReturnType<typeof GoogleGenAI.prototype.live.connect>>;

const ConverseModal: React.FC<ConverseModalProps> = ({ isOpen, onClose, agent, onSaveConversation, onMagnifyAvatar }) => {
  const [status, setStatus] = useState<'Idle' | 'Connecting' | 'Listening' | 'Speaking' | 'Error'>('Idle');
  const [transcript, setTranscript] = useState<ConversationEntry[]>([]);
  const [currentInput, setCurrentInput] = useState('');
  const [currentOutput, setCurrentOutput] = useState('');
  
  const sessionRef = useRef<Promise<LiveSession> | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const scriptProcessorRef = useRef<ScriptProcessorNode | null>(null);
  const sourceNodeRef = useRef<MediaStreamAudioSourceNode | null>(null);
  
  const outputAudioContextRef = useRef<AudioContext | null>(null);
  const outputGainNodeRef = useRef<GainNode | null>(null);
  const nextStartTimeRef = useRef(0);
  const audioSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());

  useEffect(() => {
    if (isOpen && agent) {
      startSession();
    } else {
      endSession();
    }

    return () => {
      endSession();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, agent]);

  const startSession = async () => {
    if (status !== 'Idle' || !agent) return;
    setStatus('Connecting');
    setTranscript([]);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;

      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });
      
      sessionRef.current = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        config: {
          systemInstruction: agent.personality.distilledDirective || agent.personality.basePrompt,
          responseModalities: [Modality.AUDIO],
          inputAudioTranscription: {},
          outputAudioTranscription: {},
        },
        callbacks: {
          onopen: () => {
            setStatus('Listening');
            setupAudioProcessing(stream);
          },
          onmessage: handleServerMessage,
          onerror: (e) => {
            console.error('Session error:', e);
            setStatus('Error');
          },
          onclose: () => {
            setStatus('Idle');
          },
        },
      });
    } catch (err) {
      console.error('Failed to start session or get media:', err);
      setStatus('Error');
    }
  };

  const setupAudioProcessing = (stream: MediaStream) => {
    audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
    sourceNodeRef.current = audioContextRef.current.createMediaStreamSource(stream);
    scriptProcessorRef.current = audioContextRef.current.createScriptProcessor(4096, 1, 1);
    
    scriptProcessorRef.current.onaudioprocess = (audioProcessingEvent) => {
      const inputData = audioProcessingEvent.inputBuffer.getChannelData(0);
      const l = inputData.length;
      const int16 = new Int16Array(l);
      for (let i = 0; i < l; i++) {
        int16[i] = inputData[i] * 32768;
      }
      const pcmBlob: Blob = {
        data: encode(new Uint8Array(int16.buffer)),
        mimeType: 'audio/pcm;rate=16000',
      };
      
      if(sessionRef.current){
        sessionRef.current.then((session) => {
          session.sendRealtimeInput({ media: pcmBlob });
        });
      }
    };
    
    sourceNodeRef.current.connect(scriptProcessorRef.current);
    scriptProcessorRef.current.connect(audioContextRef.current.destination);

    outputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    outputGainNodeRef.current = outputAudioContextRef.current.createGain();
    outputGainNodeRef.current.connect(outputAudioContextRef.current.destination);
  };

  const handleServerMessage = async (message: LiveServerMessage) => {
    if (message.serverContent?.inputTranscription) {
      setCurrentInput(prev => prev + message.serverContent!.inputTranscription!.text);
    }
    if (message.serverContent?.outputTranscription) {
      setStatus('Speaking');
      setCurrentOutput(prev => prev + message.serverContent!.outputTranscription!.text);
    }
    if (message.serverContent?.turnComplete) {
      setTranscript(prev => [
        ...prev,
        { speaker: 'user', text: currentInput, timestamp: new Date().toISOString() },
        { speaker: 'agent', text: currentOutput, timestamp: new Date().toISOString() }
      ]);
      setCurrentInput('');
      setCurrentOutput('');
      setStatus('Listening');
    }
    
    const audioData = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
    if (audioData && outputAudioContextRef.current && outputGainNodeRef.current) {
        const ctx = outputAudioContextRef.current;
        nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);
        const audioBuffer = await decodeAudioData(decode(audioData), ctx, 24000, 1);
        const source = ctx.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(outputGainNodeRef.current);
        source.addEventListener('ended', () => audioSourcesRef.current.delete(source));
        source.start(nextStartTimeRef.current);
        nextStartTimeRef.current += audioBuffer.duration;
        audioSourcesRef.current.add(source);
    }

    if (message.serverContent?.interrupted) {
        for (const source of audioSourcesRef.current.values()) {
          source.stop();
        }
        audioSourcesRef.current.clear();
        nextStartTimeRef.current = 0;
    }
  };

  const endSession = () => {
    if (sessionRef.current) {
        sessionRef.current.then(session => session.close());
        sessionRef.current = null;
    }
    
    sourceNodeRef.current?.disconnect();
    scriptProcessorRef.current?.disconnect();
    audioContextRef.current?.close().catch(console.error);

    outputGainNodeRef.current?.disconnect();
    outputAudioContextRef.current?.close().catch(console.error);

    mediaStreamRef.current?.getTracks().forEach(track => track.stop());
    mediaStreamRef.current = null;

    if (agent && transcript.length > 0) {
      onSaveConversation(agent.id, transcript);
    }
    
    setStatus('Idle');
    setCurrentInput('');
    setCurrentOutput('');
    setTranscript([]);
  };

  const handleClose = () => {
    endSession();
    onClose();
  };

  if (!isOpen || !agent) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 border border-blue-500/30 rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col">
        <div className="flex justify-between items-center p-4 border-b border-gray-700">
          <div className="flex items-center space-x-3">
            <div 
              className="w-10 h-10 bg-gray-900 rounded-md overflow-hidden flex items-center justify-center cursor-pointer transition-transform hover:scale-110"
              onClick={() => onMagnifyAvatar({ src: agent.avatar, name: agent.name })}
            >
                <AsciiArt 
                  src={agent.avatar} 
                  alt={agent.name} 
                  charWidth={20}
                  className="font-mono text-[4px] leading-none text-blue-300"
                />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-200">Converse with {agent.name}</h2>
              <p className="text-sm text-gray-400 capitalize">Status: {status}</p>
            </div>
          </div>
          <button onClick={handleClose} className="p-1 rounded-full hover:bg-gray-700 transition-colors">
            <XMarkIcon className="w-6 h-6" />
          </button>
        </div>
        <div className="p-6 flex-grow overflow-y-auto space-y-4">
          {transcript.map((entry, index) => (
            <div key={index} className={entry.speaker === 'user' ? 'text-right' : 'text-left'}>
              <div className={`inline-block p-3 rounded-lg max-w-lg ${entry.speaker === 'user' ? 'bg-blue-800 text-blue-100' : 'bg-purple-800 text-purple-100'}`}>
                {entry.text}
              </div>
            </div>
          ))}
          {currentInput && <div className="text-right"><div className="inline-block p-3 rounded-lg max-w-lg bg-blue-800/50 text-blue-200 italic">{currentInput}</div></div>}
          {currentOutput && <div className="text-left"><div className="inline-block p-3 rounded-lg max-w-lg bg-purple-800/50 text-purple-200 italic">{currentOutput}</div></div>}
          {status === 'Error' && <p className="text-red-400 text-center">Connection failed. Please check microphone permissions and your API key.</p>}
        </div>
        <div className="p-4 border-t border-gray-700">
           <button onClick={handleClose} className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-md transition-colors">End Conversation</button>
        </div>
      </div>
    </div>
  );
};

export default ConverseModal;
