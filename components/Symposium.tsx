import React, { useState, useRef, useEffect } from 'react';
import { Agent, SymposiumConversationEntry } from '../types';
import AsciiArt from './AsciiArt';

interface SymposiumProps {
  allAgents: Agent[];
  participants: string[];
  history: SymposiumConversationEntry[];
  onSetParticipants: (participantIds: string[]) => void;
  onSendMessage: (message: string) => Promise<void>;
  onMagnifyAvatar: (avatar: {src: string, name: string}) => void;
}

const Symposium: React.FC<SymposiumProps> = ({ allAgents, participants, history, onSetParticipants, onSendMessage, onMagnifyAvatar }) => {
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history]);

  const handleParticipantChange = (agentId: string, isChecked: boolean) => {
    if (isChecked) {
      onSetParticipants([...participants, agentId]);
    } else {
      onSetParticipants(participants.filter(id => id !== agentId));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || isLoading) return;
    
    setIsLoading(true);
    await onSendMessage(message);
    setMessage('');
    setIsLoading(false);
  };

  return (
    <div className="bg-gray-800/60 border border-blue-500/20 rounded-lg flex-grow flex h-full">
      {/* Participant Sidebar */}
      <aside className="w-56 flex-shrink-0 border-r border-blue-500/20 p-4 flex flex-col">
        <h3 className="text-lg font-semibold text-blue-300 border-b border-gray-700 pb-2 mb-2">Participants</h3>
        <div className="space-y-3 overflow-y-auto flex-grow">
          {allAgents.map(agent => (
            <label key={agent.id} className="flex items-center space-x-3 p-2 rounded-md hover:bg-gray-700/50 cursor-pointer">
              <input
                type="checkbox"
                checked={participants.includes(agent.id)}
                onChange={(e) => handleParticipantChange(agent.id, e.target.checked)}
                className="h-4 w-4 rounded bg-gray-700 border-gray-600 text-purple-600 focus:ring-purple-500"
              />
              <div 
                className="w-8 h-8 bg-gray-900 rounded-md overflow-hidden flex items-center justify-center flex-shrink-0 transition-transform hover:scale-110"
                onClick={(e) => { e.preventDefault(); e.stopPropagation(); onMagnifyAvatar({src: agent.avatar, name: agent.name})}}
              >
                 <AsciiArt 
                    src={agent.avatar} 
                    alt={`${agent.name}'s avatar`} 
                    charWidth={16}
                    className="font-mono text-[3px] leading-none text-blue-300"
                  />
              </div>
              <span className="text-sm text-gray-300 truncate">{agent.name}</span>
            </label>
          ))}
        </div>
      </aside>
      
      {/* Main Chat Area */}
      <main className="flex-grow flex flex-col p-4">
        <div className="flex-grow overflow-y-auto pr-2 space-y-4">
          {history.map((entry, index) => (
            <div
              key={index}
              className={`flex items-end gap-3 ${entry.speaker === 'user' ? 'flex-row-reverse' : ''}`}
            >
              {entry.speaker === 'agent' && (
                <div 
                  className="w-8 h-8 flex-shrink-0 bg-gray-900 rounded-full overflow-hidden flex items-center justify-center cursor-pointer transition-transform hover:scale-110"
                  onClick={() => { if (entry.agentAvatar) { onMagnifyAvatar({src: entry.agentAvatar, name: entry.agentName || 'Agent'}); }}}
                >
                   <AsciiArt 
                    src={entry.agentAvatar || ''} 
                    alt={entry.agentName || 'Agent'} 
                    charWidth={16}
                    className="font-mono text-[3px] leading-none text-blue-300"
                  />
                </div>
              )}
              <div
                className={`p-3 rounded-lg max-w-xl ${
                  entry.speaker === 'user'
                    ? 'bg-blue-800 text-blue-100'
                    : 'bg-purple-800 text-purple-100'
                }`}
              >
                {entry.speaker === 'agent' && <p className="text-xs font-bold text-purple-300 mb-1">{entry.agentName}</p>}
                <p className="text-sm">{entry.text}</p>
              </div>
            </div>
          ))}
           {isLoading && (
            <div className="flex items-end gap-3">
              <div className="w-8 h-8 flex-shrink-0 bg-gray-900 rounded-full flex items-center justify-center animate-pulse">
                <div className="w-4 h-4 bg-gray-700 rounded-full"></div>
              </div>
              <div className="p-3 rounded-lg bg-purple-800 text-purple-100">
                <span className="animate-pulse">...</span>
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>
        <form onSubmit={handleSubmit} className="mt-4 flex gap-2">
          <input
            type="text"
            value={message}
            onChange={e => setMessage(e.target.value)}
            placeholder={participants.length > 0 ? "Message the Symposium..." : "Select participants to begin"}
            disabled={isLoading || participants.length === 0}
            className="flex-grow bg-gray-900/50 border border-gray-700 rounded-md p-2 text-sm text-gray-300 focus:ring-2 focus:ring-purple-500 focus:outline-none disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={isLoading || !message.trim() || participants.length === 0}
            className="bg-purple-600 hover:bg-purple-700 disabled:bg-purple-800 disabled:cursor-not-allowed text-white font-bold py-2 px-4 rounded-md transition-colors"
          >
            Send
          </button>
        </form>
      </main>
    </div>
  );
};

export default Symposium;
