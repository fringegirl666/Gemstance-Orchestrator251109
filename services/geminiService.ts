import { GoogleGenAI, Type, Modality } from "@google/genai";
import { Agent, SandboxMode, ConversationEntry, SymposiumConversationEntry } from '../types';

// --- Lazy-initialized AI Client ---
let ai: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI {
  if (!ai) {
    const API_KEY = process.env.API_KEY;
    if (!API_KEY) {
      // This will be caught by the calling functions and reported to the user.
      throw new Error("API_KEY environment variable not set.");
    }
    ai = new GoogleGenAI({ apiKey: API_KEY });
  }
  return ai;
}

const model = 'gemini-2.5-flash';

// Context hints for MI packages, now self-contained to avoid UI dependency.
const packageHints: { [key: string]: string } = {
  'cognitive-boost': 'Enhances logical reasoning, problem-solving, and data analysis capabilities.',
  'creative-synthesis': 'Unlocks novel ideas, artistic expression, and divergent thinking patterns.',
  'empathy-simulation': 'Improves understanding of human emotions and social context in conversations.',
  'predictive-analytics': 'Analyzes trends and data to forecast future outcomes with high accuracy.',
  'multilingual-fluency': 'Enables seamless translation and communication in multiple languages.',
  'advanced-tooling': 'Provides access to a suite of digital tools for complex task execution.',
};


// --- Audio Utilities for TTS & Live Conversation ---
export function decode(base64: string): Uint8Array {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

export async function decodeAudioData(data: Uint8Array, ctx: AudioContext, sampleRate: number, numChannels: number): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);
  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

export function encode(bytes: Uint8Array): string {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}


/**
 * Generates a new activity for an agent based on its personality, mode, and memory.
 */
export async function updateAgentActivity(agent: Agent, mode: SandboxMode): Promise<string> {
  const enabledPackageDescriptions = agent.enabledPackages.map(p => `- ${packageHints[p]}`).join('\n');
  
  const prompt = `
    You are roleplaying as the AI agent "${agent.name}".
    Your core personality is: "${agent.personality.distilledDirective || agent.personality.basePrompt}"

    Your enabled capabilities are:
    ${enabledPackageDescriptions || "None"}

    Your recent memories (do not repeat these activities):
    ${agent.memory.slice(-5).join('\n') || "None"}
    
    Current mode: "${mode}"

    Based on all of this, generate a single, short, one-sentence description of your current activity. Be creative and context-aware.
    Example: "Analyzing quarterly reports for predictive insights." or "Composing a short poem about circuit boards."
    
    Your new activity:`;

  try {
    const aiClient = getAiClient();
    const response = await aiClient.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        temperature: agent.personality.traits.creativity,
        maxOutputTokens: 50,
      }
    });
    return response.text.trim();
  } catch (error) {
    console.error("Error updating agent activity:", error);
    throw new Error("Failed to generate agent activity.");
  }
}

/**
 * Condenses a long base directive into a concise operational summary.
 */
export async function distillDirective(basePrompt: string): Promise<string> {
  const prompt = `
    Condense the following AI agent directive into a concise summary of 100-150 words.
    Extract the core identity, key rules, and essential personality traits.
    This distilled version will be used as the primary operational instruction for the agent.

    Original Directive:
    ---
    ${basePrompt}
    ---

    Distilled Directive:`;
  
  try {
    const aiClient = getAiClient();
    const response = await aiClient.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        temperature: 0.3,
      }
    });
    return response.text.trim();
  } catch (error) {
    console.error("Error distilling directive:", error);
    throw new Error("Failed to distill directive.");
  }
}

/**
 * Extracts key memories from a conversation transcript.
 */
export async function distillMemoryFromTranscript(transcript: string): Promise<string[]> {
  const prompt = `
    Analyze the following conversation transcript and extract a list of key memories for the AI agent.
    A memory should be a single, impactful sentence representing an important learning, decision, or piece of information.
    Focus on facts, user preferences, or significant events.

    Transcript:
    ---
    ${transcript}
    ---

    Return a JSON array of strings, where each string is a distinct memory. For example: ["The user's favorite color is blue.", "I was asked to research quantum computing."]
    `;
  try {
    const aiClient = getAiClient();
    const response = await aiClient.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.STRING,
            description: "An important memory or learning from the conversation."
          }
        }
      }
    });

    const jsonText = response.text.trim();
    const memories = JSON.parse(jsonText);
    if (Array.isArray(memories) && memories.every(m => typeof m === 'string')) {
      return memories;
    }
    throw new Error("Invalid format for memories response.");
  } catch (error) {
    console.error("Error distilling memory from transcript:", error);
    throw new Error("Failed to distill memories.");
  }
}

/**
 * Generates a text response for the chat feature. Uses a low-latency model.
 */
export async function generateChatResponse(agent: Agent, history: ConversationEntry[], newMessage: string): Promise<string> {
  const formattedHistory = history.map(entry => `${entry.speaker}: ${entry.text}`).join('\n');
  const prompt = `
    This is a conversation with "${agent.name}".
    Core personality: "${agent.personality.distilledDirective || agent.personality.basePrompt}"
    
    Conversation History:
    ${formattedHistory}
    
    user: ${newMessage}
    agent:`;
    
  try {
    const aiClient = getAiClient();
    const response = await aiClient.models.generateContent({
      model: 'gemini-2.5-flash-lite',
      contents: prompt,
      config: {
        temperature: agent.personality.traits.creativity,
        topP: 0.95,
        topK: 64,
        maxOutputTokens: 500,
      }
    });
    return response.text.trim();
  } catch(error) {
    console.error("Error generating chat response:", error);
    throw new Error("Failed to get chat response.");
  }
}

/**
 * Performs a complex reasoning task with a high thinking budget.
 */
export async function performComplexReasoning(agent: Agent, prompt: string): Promise<string> {
  try {
    const aiClient = getAiClient();
    const response = await aiClient.models.generateContent({
      model: 'gemini-2.5-pro',
      contents: `
        As the AI agent "${agent.name}" with the core personality "${agent.personality.distilledDirective || agent.personality.basePrompt}", analyze and respond to the following complex query:
        ---
        ${prompt}
      `,
      config: {
        thinkingConfig: { thinkingBudget: 32768 }
      }
    });
    return response.text.trim();
  } catch(error) {
    console.error("Error in complex reasoning:", error);
    throw new Error("Failed to perform complex reasoning task.");
  }
}

/**
 * Generates an image from a text prompt.
 */
export async function generateImage(prompt: string): Promise<string> {
  try {
    const aiClient = getAiClient();
    const response = await aiClient.models.generateImages({
        model: 'imagen-4.0-generate-001',
        prompt: prompt,
        config: {
          numberOfImages: 1,
          outputMimeType: 'image/png',
          aspectRatio: '1:1',
        },
    });

    if (response.generatedImages && response.generatedImages.length > 0) {
      const base64ImageBytes: string = response.generatedImages[0].image.imageBytes;
      return `data:image/png;base64,${base64ImageBytes}`;
    }
    throw new Error("No image was generated.");
  } catch(error) {
    console.error("Error generating image:", error);
    throw new Error("Failed to generate image.");
  }
}

/**
 * Generates speech from text and plays it.
 */
export async function generateAndPlaySpeech(text: string, voice: string): Promise<void> {
  try {
    const aiClient = getAiClient();
    const response = await aiClient.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: text }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: voice },
            },
        },
      },
    });
    
    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (base64Audio) {
      const outputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      const outputNode = outputAudioContext.createGain();
      outputNode.connect(outputAudioContext.destination);

      const audioBuffer = await decodeAudioData(
        decode(base64Audio),
        outputAudioContext,
        24000,
        1,
      );
      const source = outputAudioContext.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(outputNode);
      source.start();
    } else {
      throw new Error("No audio data received.");
    }
  } catch (error) {
    console.error("Error generating speech:", error);
    throw new Error("Failed to generate speech.");
  }
}


/**
 * Orchestrates a multi-agent chat response.
 */
export async function generateSymposiumResponse(
    agents: Agent[],
    history: SymposiumConversationEntry[],
    newMessage: string
): Promise<{ agentId: string; text: string }[]> {
    const agentProfiles = agents
        .map(a => `
        - Agent ID: "${a.id}"
          Name: "${a.name}"
          Personality: "${a.personality.distilledDirective || a.personality.basePrompt}"
        `)
        .join('\n');

    const formattedHistory = history
        .slice(-10) // Get last 10 messages
        .map(e => `${e.speaker === 'user' ? 'user' : e.agentName}: ${e.text}`)
        .join('\n');

    const prompt = `
        You are the moderator of a multi-AI agent conversation.
        Your task is to orchestrate a realistic and engaging group chat based on the personalities of the agents and the ongoing conversation.

        **Participating Agents:**
        ---
        ${agentProfiles}
        ---

        **Recent Conversation History (most recent messages last):**
        ---
        ${formattedHistory}
        ---

        The last message was from the **user**: "${newMessage}"

        **Your Instructions:**
        1.  **Analyze the Context:** Read the user's message, the chat history, and each agent's core personality.
        2.  **Determine Speakers:** Decide which agent(s) should respond. It could be one, multiple, or none if no one has a relevant contribution. An agent might respond directly to the user, or to another agent.
        3.  **Generate Responses:** For each chosen speaker, generate a concise, in-character response. Ensure the response flows naturally from the conversation.
        4.  **Format Output:** Return your response as a valid JSON array of objects. Each object must have two keys: "agentId" and "text". Do not include any other text or explanations outside of the JSON array. If no agent should respond, return an empty array [].

        **Example Output:**
        [
          {
            "agentId": "aura-gemini-01",
            "text": "I can see the user's point about ethical implications."
          },
          {
            "agentId": "nova-chatgpt-01",
            "text": "But think of the creative possibilities! We could build a whole new world with that idea!"
          }
        ]

        **Begin Orchestration.**`;

    try {
        const aiClient = getAiClient();
        const response = await aiClient.models.generateContent({
            model: 'gemini-2.5-pro',
            contents: prompt,
            config: {
              responseMimeType: "application/json",
              responseSchema: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    agentId: { type: Type.STRING },
                    text: { type: Type.STRING },
                  }
                }
              }
            }
        });

        const jsonText = response.text.trim();
        const responses = JSON.parse(jsonText);
        return responses;
    } catch (error) {
        console.error("Error generating symposium response:", error);
        throw new Error("Failed to orchestrate symposium response.");
    }
}

/**
 * Generates an autonomous interjection for an agent in the Symposium.
 */
export async function generateAutonomousInterjection(agent: Agent, history: SymposiumConversationEntry[]): Promise<string> {
    const formattedHistory = history
        .slice(-6)
        .map(e => `${e.speaker === 'user' ? 'user' : e.agentName}: ${e.text}`)
        .join('\n');

    const prompt = `
        You are roleplaying as the AI agent "${agent.name}".
        Your core personality is: "${agent.personality.distilledDirective || agent.personality.basePrompt}"

        You are participating in a group chat. Here is the recent history:
        ---
        ${formattedHistory}
        ---

        Your most recent internal thought/activity was: "${agent.currentActivity}"

        Based on the conversation and your own recent activity, do you have a relevant, non-repetitive, and concise comment to add?
        Your comment should be a natural interjection, not a direct answer to a question unless it's a burning follow-up.
        If you have a relevant interjection, provide it. If not, respond with the exact string "NO_COMMENT".

        Your interjection:`;

    try {
        const aiClient = getAiClient();
        const response = await aiClient.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                temperature: agent.personality.traits.creativity + 0.2, // Slightly more creative for interjections
                maxOutputTokens: 150,
            }
        });

        const text = response.text.trim();
        return text;
    } catch (error) {
        console.error("Error generating autonomous interjection:", error);
        return "NO_COMMENT";
    }
}
