import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import type { BridgeMode } from '@workbench/sdk-bridge';

export type ConnectionStatus = 'disconnected' | 'connecting' | 'connected' | 'error';

export interface Site {
  siteKey: string;
  name: string;
  description?: string;
  containers: string[];
  createdAt: number;
  updatedAt: number;
}

export interface WorkbenchState {
  // Site Selection
  currentSiteKey: string | null;
  currentContainer: string | null;
  sites: Site[];

  // Connection State
  connectionMode: BridgeMode;
  connectionStatus: ConnectionStatus;
  connectionError: string | null;

  // UI State
  sidebarOpen: boolean;
  aiPanelOpen: boolean;

  // Actions
  setSites: (sites: Site[]) => void;
  selectSite: (siteKey: string | null) => void;
  selectContainer: (container: string | null) => void;
  setConnectionMode: (mode: BridgeMode) => void;
  setConnectionStatus: (status: ConnectionStatus) => void;
  setConnectionError: (error: string | null) => void;
  toggleSidebar: () => void;
  toggleAiPanel: () => void;
  setSidebarOpen: (open: boolean) => void;
  setAiPanelOpen: (open: boolean) => void;
  reset: () => void;
}

const initialState = {
  currentSiteKey: null,
  currentContainer: null,
  sites: [],
  connectionMode: 'mock' as BridgeMode,
  connectionStatus: 'disconnected' as ConnectionStatus,
  connectionError: null,
  sidebarOpen: true,
  aiPanelOpen: false,
};

export const useWorkbenchStore = create<WorkbenchState>()(
  devtools(
    persist(
      immer((set) => ({
        ...initialState,

        setSites: (sites) =>
          set((state) => {
            state.sites = sites;
          }),

        selectSite: (siteKey) =>
          set((state) => {
            state.currentSiteKey = siteKey;
            // Reset container when switching sites
            if (siteKey !== state.currentSiteKey) {
              state.currentContainer = null;
            }
          }),

        selectContainer: (container) =>
          set((state) => {
            state.currentContainer = container;
          }),

        setConnectionMode: (mode) =>
          set((state) => {
            state.connectionMode = mode;
          }),

        setConnectionStatus: (status) =>
          set((state) => {
            state.connectionStatus = status;
          }),

        setConnectionError: (error) =>
          set((state) => {
            state.connectionError = error;
          }),

        toggleSidebar: () =>
          set((state) => {
            state.sidebarOpen = !state.sidebarOpen;
          }),

        toggleAiPanel: () =>
          set((state) => {
            state.aiPanelOpen = !state.aiPanelOpen;
          }),

        setSidebarOpen: (open) =>
          set((state) => {
            state.sidebarOpen = open;
          }),

        setAiPanelOpen: (open) =>
          set((state) => {
            state.aiPanelOpen = open;
          }),

        reset: () => set(initialState),
      })),
      {
        name: 'workbench-store',
        partialize: (state) => ({
          currentSiteKey: state.currentSiteKey,
          currentContainer: state.currentContainer,
          connectionMode: state.connectionMode,
          sidebarOpen: state.sidebarOpen,
        }),
      }
    ),
    { name: 'WorkbenchStore' }
  )
);
