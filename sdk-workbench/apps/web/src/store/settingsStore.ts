import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';

export type Theme = 'light' | 'dark' | 'system';
export type EditorFontSize = 'small' | 'medium' | 'large';
export type JsonIndent = 2 | 4;

export interface EditorSettings {
  fontSize: EditorFontSize;
  lineNumbers: boolean;
  wordWrap: boolean;
  minimap: boolean;
  formatOnSave: boolean;
  jsonIndent: JsonIndent;
  autoComplete: boolean;
}

export interface ConnectionSettings {
  defaultMode: 'live' | 'mock' | 'hybrid';
  enableNetworkInterception: boolean;
  interceptPatterns: string[];
  autoConnect: boolean;
  reconnectOnError: boolean;
  connectionTimeout: number;
}

export interface DebugSettings {
  maxEventHistory: number;
  maxNetworkHistory: number;
  maxConsoleHistory: number;
  autoScroll: boolean;
  showTimestamps: boolean;
  groupSimilarEvents: boolean;
}

export interface AISettings {
  enabled: boolean;
  apiKey: string | null;
  model: string;
  maxTokens: number;
  temperature: number;
  includeContext: boolean;
  autoSuggest: boolean;
}

export interface UISettings {
  theme: Theme;
  sidebarPosition: 'left' | 'right';
  defaultSidebarWidth: number;
  defaultAIPanelWidth: number;
  showWelcomeScreen: boolean;
  enableAnimations: boolean;
  compactMode: boolean;
}

export interface SettingsState {
  // Settings Groups
  editor: EditorSettings;
  connection: ConnectionSettings;
  debug: DebugSettings;
  ai: AISettings;
  ui: UISettings;

  // Recent Items
  recentSites: string[];
  maxRecentSites: number;

  // Actions
  // Editor Actions
  setEditorSetting: <K extends keyof EditorSettings>(
    key: K,
    value: EditorSettings[K]
  ) => void;
  resetEditorSettings: () => void;

  // Connection Actions
  setConnectionSetting: <K extends keyof ConnectionSettings>(
    key: K,
    value: ConnectionSettings[K]
  ) => void;
  addInterceptPattern: (pattern: string) => void;
  removeInterceptPattern: (pattern: string) => void;
  resetConnectionSettings: () => void;

  // Debug Actions
  setDebugSetting: <K extends keyof DebugSettings>(
    key: K,
    value: DebugSettings[K]
  ) => void;
  resetDebugSettings: () => void;

  // AI Actions
  setAISetting: <K extends keyof AISettings>(
    key: K,
    value: AISettings[K]
  ) => void;
  resetAISettings: () => void;

  // UI Actions
  setUISetting: <K extends keyof UISettings>(
    key: K,
    value: UISettings[K]
  ) => void;
  resetUISettings: () => void;

  // Recent Sites Actions
  addRecentSite: (siteKey: string) => void;
  removeRecentSite: (siteKey: string) => void;
  clearRecentSites: () => void;

  // Global Actions
  exportSettings: () => string;
  importSettings: (json: string) => boolean;
  resetAllSettings: () => void;
}

const defaultEditorSettings: EditorSettings = {
  fontSize: 'medium',
  lineNumbers: true,
  wordWrap: true,
  minimap: false,
  formatOnSave: true,
  jsonIndent: 2,
  autoComplete: true,
};

const defaultConnectionSettings: ConnectionSettings = {
  defaultMode: 'mock',
  enableNetworkInterception: false,
  interceptPatterns: [
    '/api/config',
    '/v\\d+/config',
    'config\\.json',
  ],
  autoConnect: false,
  reconnectOnError: true,
  connectionTimeout: 10000,
};

const defaultDebugSettings: DebugSettings = {
  maxEventHistory: 1000,
  maxNetworkHistory: 500,
  maxConsoleHistory: 500,
  autoScroll: true,
  showTimestamps: true,
  groupSimilarEvents: false,
};

const defaultAISettings: AISettings = {
  enabled: true,
  apiKey: null,
  model: 'claude-3-sonnet-20240229',
  maxTokens: 4096,
  temperature: 0.7,
  includeContext: true,
  autoSuggest: false,
};

const defaultUISettings: UISettings = {
  theme: 'system',
  sidebarPosition: 'left',
  defaultSidebarWidth: 256,
  defaultAIPanelWidth: 320,
  showWelcomeScreen: true,
  enableAnimations: true,
  compactMode: false,
};

const initialState = {
  editor: defaultEditorSettings,
  connection: defaultConnectionSettings,
  debug: defaultDebugSettings,
  ai: defaultAISettings,
  ui: defaultUISettings,
  recentSites: [],
  maxRecentSites: 10,
};

export const useSettingsStore = create<SettingsState>()(
  devtools(
    persist(
      immer((set, get) => ({
        ...initialState,

        setEditorSetting: (key, value) =>
          set((state) => {
            state.editor[key] = value;
          }),

        resetEditorSettings: () =>
          set((state) => {
            state.editor = { ...defaultEditorSettings };
          }),

        setConnectionSetting: (key, value) =>
          set((state) => {
            state.connection[key] = value;
          }),

        addInterceptPattern: (pattern) =>
          set((state) => {
            if (!state.connection.interceptPatterns.includes(pattern)) {
              state.connection.interceptPatterns.push(pattern);
            }
          }),

        removeInterceptPattern: (pattern) =>
          set((state) => {
            state.connection.interceptPatterns = state.connection.interceptPatterns.filter(
              (p) => p !== pattern
            );
          }),

        resetConnectionSettings: () =>
          set((state) => {
            state.connection = { ...defaultConnectionSettings };
          }),

        setDebugSetting: (key, value) =>
          set((state) => {
            state.debug[key] = value;
          }),

        resetDebugSettings: () =>
          set((state) => {
            state.debug = { ...defaultDebugSettings };
          }),

        setAISetting: (key, value) =>
          set((state) => {
            state.ai[key] = value;
          }),

        resetAISettings: () =>
          set((state) => {
            state.ai = { ...defaultAISettings };
          }),

        setUISetting: (key, value) =>
          set((state) => {
            state.ui[key] = value;
          }),

        resetUISettings: () =>
          set((state) => {
            state.ui = { ...defaultUISettings };
          }),

        addRecentSite: (siteKey) =>
          set((state) => {
            // Remove if already exists
            state.recentSites = state.recentSites.filter((s) => s !== siteKey);
            // Add to front
            state.recentSites.unshift(siteKey);
            // Trim to max
            if (state.recentSites.length > state.maxRecentSites) {
              state.recentSites = state.recentSites.slice(0, state.maxRecentSites);
            }
          }),

        removeRecentSite: (siteKey) =>
          set((state) => {
            state.recentSites = state.recentSites.filter((s) => s !== siteKey);
          }),

        clearRecentSites: () =>
          set((state) => {
            state.recentSites = [];
          }),

        exportSettings: () => {
          const state = get();
          return JSON.stringify({
            editor: state.editor,
            connection: state.connection,
            debug: state.debug,
            ai: { ...state.ai, apiKey: null }, // Don't export API key
            ui: state.ui,
          }, null, 2);
        },

        importSettings: (json) => {
          try {
            const settings = JSON.parse(json);
            set((state) => {
              if (settings.editor) Object.assign(state.editor, settings.editor);
              if (settings.connection) Object.assign(state.connection, settings.connection);
              if (settings.debug) Object.assign(state.debug, settings.debug);
              if (settings.ai) {
                // Don't overwrite API key from import
                const currentApiKey = state.ai.apiKey;
                Object.assign(state.ai, settings.ai);
                state.ai.apiKey = currentApiKey;
              }
              if (settings.ui) Object.assign(state.ui, settings.ui);
            });
            return true;
          } catch {
            return false;
          }
        },

        resetAllSettings: () => set(initialState),
      })),
      {
        name: 'settings-store',
        partialize: (state) => ({
          editor: state.editor,
          connection: state.connection,
          debug: state.debug,
          ai: { ...state.ai, apiKey: null }, // Don't persist API key
          ui: state.ui,
          recentSites: state.recentSites,
        }),
      }
    ),
    { name: 'SettingsStore' }
  )
);
