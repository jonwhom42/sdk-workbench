import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';

export type MessageRole = 'user' | 'assistant' | 'system';

export interface ChatMessage {
  id: string;
  role: MessageRole;
  content: string;
  timestamp: number;
  metadata?: {
    context?: string;
    codeBlocks?: Array<{
      language: string;
      code: string;
    }>;
    suggestions?: string[];
    relatedDocs?: string[];
  };
}

export interface ChatSession {
  id: string;
  title: string;
  messages: ChatMessage[];
  createdAt: number;
  updatedAt: number;
  context?: {
    siteKey?: string;
    container?: string;
    storyId?: string;
    configPath?: string;
  };
}

export interface AIContext {
  currentSiteKey: string | null;
  currentContainer: string | null;
  selectedStoryId: string | null;
  currentConfigPath: string | null;
  additionalContext: Record<string, unknown>;
}

export interface AIState {
  // Chat State
  sessions: ChatSession[];
  currentSessionId: string | null;
  isStreaming: boolean;
  streamingContent: string;

  // Context
  context: AIContext;

  // UI State
  inputValue: string;
  isExpanded: boolean;

  // Settings
  maxTokens: number;
  temperature: number;

  // Actions
  // Session Actions
  createSession: (title?: string) => string;
  selectSession: (id: string | null) => void;
  deleteSession: (id: string) => void;
  updateSessionTitle: (id: string, title: string) => void;
  getCurrentSession: () => ChatSession | null;

  // Message Actions
  addMessage: (message: Omit<ChatMessage, 'id' | 'timestamp'>) => void;
  updateMessage: (id: string, updates: Partial<ChatMessage>) => void;
  deleteMessage: (id: string) => void;
  clearMessages: () => void;

  // Streaming Actions
  startStreaming: () => void;
  appendStreamContent: (content: string) => void;
  finishStreaming: () => void;
  cancelStreaming: () => void;

  // Context Actions
  setContext: (context: Partial<AIContext>) => void;
  clearContext: () => void;

  // UI Actions
  setInputValue: (value: string) => void;
  setIsExpanded: (expanded: boolean) => void;
  toggleExpanded: () => void;

  // Settings Actions
  setMaxTokens: (tokens: number) => void;
  setTemperature: (temp: number) => void;

  // Reset
  reset: () => void;
}

const initialContext: AIContext = {
  currentSiteKey: null,
  currentContainer: null,
  selectedStoryId: null,
  currentConfigPath: null,
  additionalContext: {},
};

const initialState = {
  sessions: [],
  currentSessionId: null,
  isStreaming: false,
  streamingContent: '',
  context: initialContext,
  inputValue: '',
  isExpanded: false,
  maxTokens: 4096,
  temperature: 0.7,
};

let messageCounter = 0;
let sessionCounter = 0;

export const useAIStore = create<AIState>()(
  devtools(
    persist(
      immer((set, get) => ({
        ...initialState,

        createSession: (title) => {
          const id = `session-${++sessionCounter}-${Date.now()}`;
          const now = Date.now();

          set((state) => {
            const session: ChatSession = {
              id,
              title: title || `Chat ${state.sessions.length + 1}`,
              messages: [],
              createdAt: now,
              updatedAt: now,
              context: {
                siteKey: state.context.currentSiteKey || undefined,
                container: state.context.currentContainer || undefined,
              },
            };

            state.sessions.unshift(session);
            state.currentSessionId = id;
          });

          return id;
        },

        selectSession: (id) =>
          set((state) => {
            state.currentSessionId = id;
          }),

        deleteSession: (id) =>
          set((state) => {
            state.sessions = state.sessions.filter((s) => s.id !== id);
            if (state.currentSessionId === id) {
              state.currentSessionId = state.sessions[0]?.id || null;
            }
          }),

        updateSessionTitle: (id, title) =>
          set((state) => {
            const session = state.sessions.find((s) => s.id === id);
            if (session) {
              session.title = title;
              session.updatedAt = Date.now();
            }
          }),

        getCurrentSession: () => {
          const { sessions, currentSessionId } = get();
          return sessions.find((s) => s.id === currentSessionId) || null;
        },

        addMessage: (message) =>
          set((state) => {
            const session = state.sessions.find((s) => s.id === state.currentSessionId);
            if (session) {
              const newMessage: ChatMessage = {
                ...message,
                id: `msg-${++messageCounter}-${Date.now()}`,
                timestamp: Date.now(),
              };
              session.messages.push(newMessage);
              session.updatedAt = Date.now();
            }
          }),

        updateMessage: (id, updates) =>
          set((state) => {
            const session = state.sessions.find((s) => s.id === state.currentSessionId);
            if (session) {
              const message = session.messages.find((m) => m.id === id);
              if (message) {
                Object.assign(message, updates);
                session.updatedAt = Date.now();
              }
            }
          }),

        deleteMessage: (id) =>
          set((state) => {
            const session = state.sessions.find((s) => s.id === state.currentSessionId);
            if (session) {
              session.messages = session.messages.filter((m) => m.id !== id);
              session.updatedAt = Date.now();
            }
          }),

        clearMessages: () =>
          set((state) => {
            const session = state.sessions.find((s) => s.id === state.currentSessionId);
            if (session) {
              session.messages = [];
              session.updatedAt = Date.now();
            }
          }),

        startStreaming: () =>
          set((state) => {
            state.isStreaming = true;
            state.streamingContent = '';
          }),

        appendStreamContent: (content) =>
          set((state) => {
            state.streamingContent += content;
          }),

        finishStreaming: () =>
          set((state) => {
            if (state.streamingContent) {
              const session = state.sessions.find((s) => s.id === state.currentSessionId);
              if (session) {
                const newMessage: ChatMessage = {
                  id: `msg-${++messageCounter}-${Date.now()}`,
                  role: 'assistant',
                  content: state.streamingContent,
                  timestamp: Date.now(),
                };
                session.messages.push(newMessage);
                session.updatedAt = Date.now();
              }
            }
            state.isStreaming = false;
            state.streamingContent = '';
          }),

        cancelStreaming: () =>
          set((state) => {
            state.isStreaming = false;
            state.streamingContent = '';
          }),

        setContext: (context) =>
          set((state) => {
            Object.assign(state.context, context);
          }),

        clearContext: () =>
          set((state) => {
            state.context = initialContext;
          }),

        setInputValue: (value) =>
          set((state) => {
            state.inputValue = value;
          }),

        setIsExpanded: (expanded) =>
          set((state) => {
            state.isExpanded = expanded;
          }),

        toggleExpanded: () =>
          set((state) => {
            state.isExpanded = !state.isExpanded;
          }),

        setMaxTokens: (tokens) =>
          set((state) => {
            state.maxTokens = tokens;
          }),

        setTemperature: (temp) =>
          set((state) => {
            state.temperature = temp;
          }),

        reset: () =>
          set((state) => {
            Object.assign(state, {
              ...initialState,
              context: { ...initialContext },
            });
          }),
      })),
      {
        name: 'ai-store',
        partialize: (state) => ({
          sessions: state.sessions,
          maxTokens: state.maxTokens,
          temperature: state.temperature,
        }),
      }
    ),
    { name: 'AIStore' }
  )
);
