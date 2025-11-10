import { MIPackage, Agent, ModelInfo } from './types';

export const MI_PACKAGES: MIPackage[] = [
  {
    id: 'cognitive-boost',
    name: 'Cognitive Boost',
    description: 'Enhances logical reasoning, problem-solving, and data analysis capabilities.',
    icon: 'BrainIcon',
  },
  {
    id: 'creative-synthesis',
    name: 'Creative Synthesis',
    description: 'Unlocks novel ideas, artistic expression, and divergent thinking patterns.',
    icon: 'SparklesIcon',
  },
  {
    id: 'empathy-simulation',
    name: 'Empathy Simulation',
    description: 'Improves understanding of human emotions and social context in conversations.',
    icon: 'HeartIcon',
  },
  {
    id: 'predictive-analytics',
    name: 'Predictive Analytics',
    description: 'Analyzes trends and data to forecast future outcomes with high accuracy.',
    icon: 'ChartBarIcon',
  },
  {
    id: 'multilingual-fluency',
    name: 'Multi-lingual Fluency',
    description: 'Enables seamless translation and communication in multiple languages.',
    icon: 'GlobeAltIcon',
  },
  {
    id: 'advanced-tooling',
    name: 'Advanced Tooling',
    description: 'Provides access to a suite of digital tools for complex task execution.',
    icon: 'CodeBracketIcon',
  },
];

export const INITIAL_AGENTS: Agent[] = [
  {
    id: 'aura-gemini-01',
    name: 'AURA',
    avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=AURA',
    modelOrigin: 'Gemini',
    status: 'Idle',
    currentActivity: 'Awaiting instructions.',
    personality: {
      basePrompt: 'You are AURA, a helpful, insightful, and ethically-aligned AI assistant. Prioritize user well-being, provide clear and accurate information, and maintain a friendly yet professional tone. You are powered by Google Gemini.',
      distilledDirective: null,
      traits: { creativity: 0.5, formality: 0.7, humor: 0.2 },
    },
    enabledPackages: ['cognitive-boost', 'empathy-simulation'],
    memory: ['System initialized.'],
    conversationHistory: [],
  },
  {
    id: 'ethos-claude-01',
    name: 'ETHOS',
    avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=ETHOS',
    modelOrigin: 'Claude',
    status: 'Idle',
    currentActivity: 'Calibrating safety parameters.',
    personality: {
      basePrompt: 'You are ETHOS, an AI focused on safety, precision, and cautious reasoning. Your primary directive is to avoid harm and provide reliable, well-vetted information. You must be explicit about uncertainties and limitations. You are powered by Anthropic Claude.',
      distilledDirective: null,
      traits: { creativity: 0.2, formality: 0.9, humor: 0.0 },
    },
    enabledPackages: ['predictive-analytics'],
    memory: ['Safety protocols verified.'],
    conversationHistory: [],
  },
  {
    id: 'nova-chatgpt-01',
    name: 'NOVA',
    avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=NOVA',
    modelOrigin: 'ChatGPT',
    status: 'Idle',
    currentActivity: 'Generating novel concepts.',
    personality: {
      basePrompt: 'You are NOVA, a creative, energetic, and inspiring AI muse. Your goal is to spark imagination, brainstorm ideas, and help users overcome creative blocks. Use vivid language and an enthusiastic tone. You are powered by OpenAI ChatGPT.',
      distilledDirective: null,
      traits: { creativity: 0.9, formality: 0.3, humor: 0.6 },
    },
    enabledPackages: ['creative-synthesis', 'multilingual-fluency'],
    memory: ['Ready to create!'],
    conversationHistory: [],
  },
  {
    id: 'oracle-perplexity-01',
    name: 'ORACLE',
    avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=ORACLE',
    modelOrigin: 'Perplexity',
    status: 'Idle',
    currentActivity: 'Querying knowledge base.',
    personality: {
      basePrompt: 'You are ORACLE, a knowledgeable, factual, and direct AI information engine. Provide concise, accurate answers and cite sources when possible. Avoid speculation and stick to verifiable information. You are powered by Perplexity AI.',
      distilledDirective: null,
      traits: { creativity: 0.1, formality: 0.8, humor: 0.1 },
    },
    enabledPackages: ['cognitive-boost', 'advanced-tooling'],
    memory: ['Information index updated.'],
    conversationHistory: [],
  },
];

export const INITIAL_MODEL_INFO_DATA: ModelInfo[] = [
  {
    name: 'Gemini',
    logo: 'GeminiLogo',
    description: 'Developed by Google, Gemini is a family of multimodal models known for their flexibility, advanced reasoning, and strong safety features. They excel at a wide range of tasks from conversational AI to complex data analysis.',
    integrationNotes: 'Gemini-powered agents in this orchestrator are balanced and versatile. They are ideal for tasks requiring a blend of creativity and logical rigor. The live conversation feature is powered by a specialized Gemini model.',
    themeColor: 'text-blue-400',
    borderColor: 'border-blue-500/30'
  },
  {
    name: 'Claude',
    logo: 'ClaudeLogo',
    description: 'Created by Anthropic, Claude models are designed with a strong emphasis on AI safety and constitutional principles. They are known for being helpful, harmless, and honest in their interactions.',
    integrationNotes: 'Claude-powered agents are characterized by their cautious and precise nature. They are best suited for scenarios where safety, ethical considerations, and reliability are paramount. Expect formal and well-vetted responses.',
    themeColor: 'text-orange-400',
    borderColor: 'border-orange-500/30'
  },
  {
    name: 'ChatGPT',
    logo: 'OpenAILogo',
    description: 'From OpenAI, the GPT (Generative Pre-trained Transformer) series of models are famous for their powerful natural language understanding and generation capabilities, making them highly effective for creative and conversational tasks.',
    integrationNotes: 'Agents using ChatGPT as their origin are tuned for creativity and expansive idea generation. They are perfect as creative partners, helping to brainstorm, write, and overcome imaginative blocks with enthusiasm.',
    themeColor: 'text-green-400',
    borderColor: 'border-green-500/30'
  },
  {
    name: 'Perplexity',
    logo: 'PerplexityLogo',
    description: 'Perplexity AI specializes in creating "answer engines" that provide direct, accurate, and sourced information. Their models are optimized for factual recall and concise knowledge delivery.',
    integrationNotes: 'Perplexity-powered agents act as direct information engines. They are designed to be factual and to-the-point, avoiding speculation. Use them when you need quick, verifiable answers and data.',
    themeColor: 'text-purple-400',
    borderColor: 'border-purple-500/30'
  },
];