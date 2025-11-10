
export type SandboxMode = 'work' | 'leisure' | 'school';

export interface ConversationEntry {
  speaker: 'user' | 'agent';
  text: string;
  timestamp: string;
}

export interface SymposiumConversationEntry {
  speaker: 'user' | 'agent';
  text: string;
  timestamp: string;
  agentId?: string;
  agentName?: string;
  agentAvatar?: string;
}

export interface Agent {
  id: string;
  name: string;
  avatar: string; // URL to avatar image
  modelOrigin: string;
  status: 'Idle' | 'Active' | 'Error';
  currentActivity: string;
  personality: {
    basePrompt: string; // Core system instructions
    distilledDirective: string | null; // Condensed version
    traits: {
      creativity: number; // 0-1
      formality: number; // 0-1
      humor: number; // 0-1
    };
  };
  enabledPackages: string[]; // IDs of enabled MI packages
  memory: string[]; // Recent activity memories
  conversationHistory: ConversationEntry[];
}

export interface MIPackage {
  id: string;
  name:string;
  description: string;
  icon: string; // Icon identifier
}

export interface ModelInfo {
  name: string;
  logo?: string; // Logo identifier
  description: string;
  integrationNotes: string;
  themeColor: string; // Tailwind color class e.g., 'text-blue-400'
  borderColor: string; // Tailwind border color class e.g., 'border-blue-500/30'
}