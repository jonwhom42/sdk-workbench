/**
 * @workbench/mock-api
 * 
 * IndexedDB-backed mock API for SDK Workbench.
 * Provides a complete simulation of the Configurator API for local development.
 */

// Main API class
export { MockConfiguratorAPI } from './api';

// Database utilities
export {
  getDatabase,
  closeDatabase,
  deleteDatabase,
  isDatabaseSeeded,
  generateId,
} from './database';

export type { HistoryEntry, WorkbenchDBSchema } from './database';

// Seed data
export { seedDatabase, demoData } from './seed-data';

// Storage utilities
export {
  getRecentSites,
  addRecentSite,
  removeRecentSite,
  clearRecentSites,
  getLastContainer,
  setLastContainer,
  clearLastContainers,
  getTheme,
  setTheme,
  getSidebarCollapsed,
  setSidebarCollapsed,
  getEditorPreferences,
  setEditorPreferences,
  clearAllStorage,
} from './storage';

export type {
  RecentSite,
  LastContainer,
  Theme,
  EditorPreferences,
} from './storage';

// Create a singleton API instance for convenience
let apiInstance: MockConfiguratorAPI | null = null;

export function getMockAPI(userId?: string): MockConfiguratorAPI {
  if (!apiInstance) {
    apiInstance = new MockConfiguratorAPI(userId);
  }
  return apiInstance;
}

export function resetMockAPI(): void {
  apiInstance = null;
}

// Re-export types from @workbench/types for convenience
export type {
  Site,
  Container,
  SDKConfig,
  Story,
  PropertyDefinition,
  PagenameDefinition,
  ApiResponse,
  ApiError,
  ValidationResult,
  ValidationError,
  ValidationWarning,
} from '@workbench/types';
