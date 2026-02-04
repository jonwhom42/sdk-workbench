import { create, type StoreApi, type UseBoundStore } from 'zustand';
import { devtools } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import type { SDKConfig, Story, PropertyDefinition, PagenameDefinition } from '@workbench/types';

export interface ConfigHistoryEntry {
  id: string;
  timestamp: number;
  action: string;
  description: string;
  snapshot: SDKConfig | null;
}

export interface ConfigState {
  // Current Config
  config: SDKConfig | null;
  isLoading: boolean;
  error: string | null;

  // Edit State
  isDirty: boolean;
  editedConfig: SDKConfig | null;

  // History (Undo/Redo)
  history: ConfigHistoryEntry[];
  historyIndex: number;
  maxHistorySize: number;

  // Selected Items
  selectedStoryId: string | null;
  selectedPropertyId: string | null;
  selectedPagenameId: string | null;

  // Expanded/Collapsed State
  expandedSections: Set<string>;

  // Actions
  setConfig: (config: SDKConfig | null) => void;
  setIsLoading: (isLoading: boolean) => void;
  setError: (error: string | null) => void;

  // Edit Actions
  updateConfig: (updates: Partial<SDKConfig>) => void;
  markDirty: () => void;
  markClean: () => void;
  discardChanges: () => void;

  // Story Actions
  selectStory: (id: string | null) => void;
  addStory: (story: Story) => void;
  updateStory: (id: string, updates: Partial<Story>) => void;
  deleteStory: (id: string) => void;

  // Property Actions
  selectProperty: (id: string | null) => void;
  addProperty: (property: PropertyDefinition) => void;
  updateProperty: (id: string, updates: Partial<PropertyDefinition>) => void;
  deleteProperty: (id: string) => void;

  // Pagename Actions
  selectPagename: (id: string | null) => void;
  addPagename: (pagename: PagenameDefinition) => void;
  updatePagename: (id: string, updates: Partial<PagenameDefinition>) => void;
  deletePagename: (id: string) => void;

  // Section Actions
  toggleSection: (section: string) => void;
  expandSection: (section: string) => void;
  collapseSection: (section: string) => void;

  // History Actions
  pushHistory: (action: string, description: string) => void;
  undo: () => void;
  redo: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;

  // Reset
  reset: () => void;
}

const initialState = {
  config: null,
  isLoading: false,
  error: null,
  isDirty: false,
  editedConfig: null,
  history: [],
  historyIndex: -1,
  maxHistorySize: 50,
  selectedStoryId: null,
  selectedPropertyId: null,
  selectedPagenameId: null,
  expandedSections: new Set<string>(),
};

export const useConfigStore: UseBoundStore<StoreApi<ConfigState>> = create<ConfigState>()(
  devtools(
    immer((set, get) => ({
      ...initialState,

      setConfig: (config) =>
        set((state) => {
          state.config = config;
          state.editedConfig = config ? JSON.parse(JSON.stringify(config)) : null;
          state.isDirty = false;
          state.error = null;
        }),

      setIsLoading: (isLoading) =>
        set((state) => {
          state.isLoading = isLoading;
        }),

      setError: (error) =>
        set((state) => {
          state.error = error;
        }),

      updateConfig: (updates) =>
        set((state) => {
          if (state.editedConfig) {
            Object.assign(state.editedConfig, updates);
            state.isDirty = true;
          }
        }),

      markDirty: () =>
        set((state) => {
          state.isDirty = true;
        }),

      markClean: () =>
        set((state) => {
          state.isDirty = false;
        }),

      discardChanges: () =>
        set((state) => {
          state.editedConfig = state.config
            ? JSON.parse(JSON.stringify(state.config))
            : null;
          state.isDirty = false;
        }),

      selectStory: (id) =>
        set((state) => {
          state.selectedStoryId = id;
        }),

      addStory: (story) =>
        set((state) => {
          if (state.editedConfig) {
            state.editedConfig.stories.push(story);
            state.isDirty = true;
          }
        }),

      updateStory: (id, updates) =>
        set((state) => {
          if (state.editedConfig) {
            const index = state.editedConfig.stories.findIndex((s) => s.id === id);
            if (index !== -1) {
              Object.assign(state.editedConfig.stories[index], updates);
              state.isDirty = true;
            }
          }
        }),

      deleteStory: (id) =>
        set((state) => {
          if (state.editedConfig) {
            state.editedConfig.stories = state.editedConfig.stories.filter(
              (s) => s.id !== id
            );
            if (state.selectedStoryId === id) {
              state.selectedStoryId = null;
            }
            state.isDirty = true;
          }
        }),

      selectProperty: (id) =>
        set((state) => {
          state.selectedPropertyId = id;
        }),

      addProperty: (property) =>
        set((state) => {
          if (state.editedConfig) {
            state.editedConfig.properties.push(property);
            state.isDirty = true;
          }
        }),

      updateProperty: (id, updates) =>
        set((state) => {
          if (state.editedConfig) {
            const index = state.editedConfig.properties.findIndex((p) => p.id === id);
            if (index !== -1) {
              Object.assign(state.editedConfig.properties[index], updates);
              state.isDirty = true;
            }
          }
        }),

      deleteProperty: (id) =>
        set((state) => {
          if (state.editedConfig) {
            state.editedConfig.properties = state.editedConfig.properties.filter(
              (p) => p.id !== id
            );
            if (state.selectedPropertyId === id) {
              state.selectedPropertyId = null;
            }
            state.isDirty = true;
          }
        }),

      selectPagename: (id) =>
        set((state) => {
          state.selectedPagenameId = id;
        }),

      addPagename: (pagename) =>
        set((state) => {
          if (state.editedConfig) {
            state.editedConfig.pagenames.push(pagename);
            state.isDirty = true;
          }
        }),

      updatePagename: (id, updates) =>
        set((state) => {
          if (state.editedConfig) {
            const index = state.editedConfig.pagenames.findIndex((p) => p.id === id);
            if (index !== -1) {
              Object.assign(state.editedConfig.pagenames[index], updates);
              state.isDirty = true;
            }
          }
        }),

      deletePagename: (id) =>
        set((state) => {
          if (state.editedConfig) {
            state.editedConfig.pagenames = state.editedConfig.pagenames.filter(
              (p) => p.id !== id
            );
            if (state.selectedPagenameId === id) {
              state.selectedPagenameId = null;
            }
            state.isDirty = true;
          }
        }),

      toggleSection: (section) =>
        set((state) => {
          if (state.expandedSections.has(section)) {
            state.expandedSections.delete(section);
          } else {
            state.expandedSections.add(section);
          }
        }),

      expandSection: (section) =>
        set((state) => {
          state.expandedSections.add(section);
        }),

      collapseSection: (section) =>
        set((state) => {
          state.expandedSections.delete(section);
        }),

      pushHistory: (action, description) =>
        set((state) => {
          const entry: ConfigHistoryEntry = {
            id: `history-${Date.now()}`,
            timestamp: Date.now(),
            action,
            description,
            snapshot: state.editedConfig
              ? JSON.parse(JSON.stringify(state.editedConfig))
              : null,
          };

          // Remove any redo history
          state.history = state.history.slice(0, state.historyIndex + 1);

          // Add new entry
          state.history.push(entry);

          // Trim to max size
          if (state.history.length > state.maxHistorySize) {
            state.history = state.history.slice(-state.maxHistorySize);
          }

          state.historyIndex = state.history.length - 1;
        }),

      undo: () =>
        set((state) => {
          if (state.historyIndex > 0) {
            state.historyIndex--;
            const entry = state.history[state.historyIndex];
            if (entry.snapshot) {
              state.editedConfig = JSON.parse(JSON.stringify(entry.snapshot));
            }
          }
        }),

      redo: () =>
        set((state) => {
          if (state.historyIndex < state.history.length - 1) {
            state.historyIndex++;
            const entry = state.history[state.historyIndex];
            if (entry.snapshot) {
              state.editedConfig = JSON.parse(JSON.stringify(entry.snapshot));
            }
          }
        }),

      canUndo: () => get().historyIndex > 0,

      canRedo: () => get().historyIndex < get().history.length - 1,

      reset: () =>
        set((state) => {
          Object.assign(state, {
            ...initialState,
            expandedSections: new Set<string>(),
          });
        }),
    })),
    { name: 'ConfigStore' }
  )
);
