import { create, type StoreApi, type UseBoundStore } from 'zustand';
import { devtools } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import type { SDKEvent, SDKData, StoryState, StepResult } from '@workbench/types';

export interface EventLogEntry extends SDKEvent {
  id: string;
  category: 'sdk' | 'config' | 'story' | 'survey' | 'recording' | 'network' | 'custom';
}

export interface NetworkLogEntry {
  id: string;
  url: string;
  method: string;
  status: number | null;
  duration: number | null;
  timestamp: number;
  intercepted: boolean;
  overridden: boolean;
  request?: {
    headers: Record<string, string>;
    body?: unknown;
  };
  response?: {
    headers: Record<string, string>;
    body?: unknown;
  };
}

export interface ConsoleLogEntry {
  id: string;
  level: 'log' | 'info' | 'warn' | 'error' | 'debug';
  message: string;
  timestamp: number;
  source?: string;
  args?: unknown[];
}

export interface StoryDebugState {
  storyId: string;
  storyName: string;
  state: StoryState;
  stepResults: StepResult[];
  startedAt: number;
  completedAt?: number;
}

export interface EventFilter {
  categories: string[];
  searchQuery: string;
  startTime: number | null;
  endTime: number | null;
  showOnlyErrors: boolean;
}

export interface DebugState {
  // Recording State
  isRecording: boolean;
  recordingStartedAt: number | null;

  // Event Log
  events: EventLogEntry[];
  maxEvents: number;
  eventFilter: EventFilter;

  // Network Log
  networkRequests: NetworkLogEntry[];
  maxNetworkRequests: number;

  // Console Log
  consoleLogs: ConsoleLogEntry[];
  maxConsoleLogs: number;

  // SDK State Snapshot
  sdkData: SDKData | null;
  lastStateUpdate: number | null;

  // Story Debugging
  activeStoryDebug: StoryDebugState | null;
  storyHistory: StoryDebugState[];

  // UI State
  activeTab: 'events' | 'state' | 'network' | 'console';
  isPaused: boolean;

  // Actions
  startRecording: () => void;
  stopRecording: () => void;
  toggleRecording: () => void;
  setPaused: (paused: boolean) => void;

  // Event Actions
  addEvent: (event: SDKEvent, category?: EventLogEntry['category']) => void;
  clearEvents: () => void;
  setEventFilter: (filter: Partial<EventFilter>) => void;
  getFilteredEvents: () => EventLogEntry[];

  // Network Actions
  addNetworkRequest: (request: Omit<NetworkLogEntry, 'id'>) => void;
  updateNetworkRequest: (id: string, updates: Partial<NetworkLogEntry>) => void;
  clearNetworkRequests: () => void;

  // Console Actions
  addConsoleLog: (entry: Omit<ConsoleLogEntry, 'id'>) => void;
  clearConsoleLogs: () => void;

  // State Actions
  updateSdkData: (data: SDKData) => void;

  // Story Debug Actions
  startStoryDebug: (storyId: string, storyName: string) => void;
  updateStoryDebug: (state: StoryState, stepResults: StepResult[]) => void;
  completeStoryDebug: () => void;
  clearStoryDebug: () => void;

  // Tab Actions
  setActiveTab: (tab: DebugState['activeTab']) => void;

  // Clear All
  clearAll: () => void;
  reset: () => void;
}

const initialEventFilter: EventFilter = {
  categories: [],
  searchQuery: '',
  startTime: null,
  endTime: null,
  showOnlyErrors: false,
};

const initialState = {
  isRecording: false,
  recordingStartedAt: null,
  events: [],
  maxEvents: 1000,
  eventFilter: initialEventFilter,
  networkRequests: [],
  maxNetworkRequests: 500,
  consoleLogs: [],
  maxConsoleLogs: 500,
  sdkData: null,
  lastStateUpdate: null,
  activeStoryDebug: null,
  storyHistory: [],
  activeTab: 'events' as const,
  isPaused: false,
};

let eventCounter = 0;
let networkCounter = 0;
let consoleCounter = 0;

function categorizeEvent(eventType: string): EventLogEntry['category'] {
  if (eventType.startsWith('sdk:')) return 'sdk';
  if (eventType.startsWith('config:')) return 'config';
  if (eventType.startsWith('story:') || eventType.startsWith('condition:') || eventType.startsWith('action:')) return 'story';
  if (eventType.startsWith('survey:')) return 'survey';
  if (eventType.startsWith('recording:')) return 'recording';
  return 'custom';
}

export const useDebugStore: UseBoundStore<StoreApi<DebugState>> = create<DebugState>()(
  devtools(
    immer((set, get) => ({
      ...initialState,

      startRecording: () =>
        set((state) => {
          state.isRecording = true;
          state.recordingStartedAt = Date.now();
          state.isPaused = false;
        }),

      stopRecording: () =>
        set((state) => {
          state.isRecording = false;
        }),

      toggleRecording: () => {
        const { isRecording } = get();
        if (isRecording) {
          get().stopRecording();
        } else {
          get().startRecording();
        }
      },

      setPaused: (paused) =>
        set((state) => {
          state.isPaused = paused;
        }),

      addEvent: (event, category) =>
        set((state) => {
          if (!state.isRecording || state.isPaused) return;

          const entry: EventLogEntry = {
            ...event,
            id: `evt-${++eventCounter}`,
            category: category || categorizeEvent(event.type),
          };

          state.events.unshift(entry);

          // Trim to max size
          if (state.events.length > state.maxEvents) {
            state.events = state.events.slice(0, state.maxEvents);
          }
        }),

      clearEvents: () =>
        set((state) => {
          state.events = [];
        }),

      setEventFilter: (filter) =>
        set((state) => {
          Object.assign(state.eventFilter, filter);
        }),

      getFilteredEvents: () => {
        const { events, eventFilter } = get();
        return events.filter((event) => {
          // Category filter
          if (eventFilter.categories.length > 0 && !eventFilter.categories.includes(event.category)) {
            return false;
          }

          // Search filter
          if (eventFilter.searchQuery) {
            const query = eventFilter.searchQuery.toLowerCase();
            if (!event.type.toLowerCase().includes(query) &&
                !JSON.stringify(event.data).toLowerCase().includes(query)) {
              return false;
            }
          }

          // Time filters
          if (eventFilter.startTime && event.timestamp < eventFilter.startTime) {
            return false;
          }
          if (eventFilter.endTime && event.timestamp > eventFilter.endTime) {
            return false;
          }

          // Error filter
          if (eventFilter.showOnlyErrors && !event.type.includes('error')) {
            return false;
          }

          return true;
        });
      },

      addNetworkRequest: (request) =>
        set((state) => {
          if (!state.isRecording || state.isPaused) return;

          const entry: NetworkLogEntry = {
            ...request,
            id: `net-${++networkCounter}`,
          };

          state.networkRequests.unshift(entry);

          if (state.networkRequests.length > state.maxNetworkRequests) {
            state.networkRequests = state.networkRequests.slice(0, state.maxNetworkRequests);
          }
        }),

      updateNetworkRequest: (id, updates) =>
        set((state) => {
          const index = state.networkRequests.findIndex((r) => r.id === id);
          if (index !== -1) {
            Object.assign(state.networkRequests[index], updates);
          }
        }),

      clearNetworkRequests: () =>
        set((state) => {
          state.networkRequests = [];
        }),

      addConsoleLog: (entry) =>
        set((state) => {
          if (!state.isRecording || state.isPaused) return;

          const log: ConsoleLogEntry = {
            ...entry,
            id: `log-${++consoleCounter}`,
          };

          state.consoleLogs.unshift(log);

          if (state.consoleLogs.length > state.maxConsoleLogs) {
            state.consoleLogs = state.consoleLogs.slice(0, state.maxConsoleLogs);
          }
        }),

      clearConsoleLogs: () =>
        set((state) => {
          state.consoleLogs = [];
        }),

      updateSdkData: (data) =>
        set((state) => {
          state.sdkData = data;
          state.lastStateUpdate = Date.now();
        }),

      startStoryDebug: (storyId, storyName) =>
        set((state) => {
          state.activeStoryDebug = {
            storyId,
            storyName,
            state: {
              story: { id: storyId, name: storyName, enabled: true, steps: [], repeatAfter: 'never' },
              status: 'running',
              currentStepIndex: 0,
              stepResults: [],
            },
            stepResults: [],
            startedAt: Date.now(),
          };
        }),

      updateStoryDebug: (storyState, stepResults) =>
        set((state) => {
          if (state.activeStoryDebug) {
            state.activeStoryDebug.state = storyState;
            state.activeStoryDebug.stepResults = stepResults;
          }
        }),

      completeStoryDebug: () =>
        set((state) => {
          if (state.activeStoryDebug) {
            state.activeStoryDebug.completedAt = Date.now();
            state.storyHistory.unshift(state.activeStoryDebug);
            state.activeStoryDebug = null;

            // Keep only last 20 story debug sessions
            if (state.storyHistory.length > 20) {
              state.storyHistory = state.storyHistory.slice(0, 20);
            }
          }
        }),

      clearStoryDebug: () =>
        set((state) => {
          state.activeStoryDebug = null;
        }),

      setActiveTab: (tab) =>
        set((state) => {
          state.activeTab = tab;
        }),

      clearAll: () =>
        set((state) => {
          state.events = [];
          state.networkRequests = [];
          state.consoleLogs = [];
          state.sdkData = null;
          state.lastStateUpdate = null;
          state.activeStoryDebug = null;
          state.storyHistory = [];
        }),

      reset: () => set(initialState),
    })),
    { name: 'DebugStore' }
  )
);
