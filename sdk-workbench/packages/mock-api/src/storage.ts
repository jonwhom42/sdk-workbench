/**
 * localStorage utilities for user preferences
 */

const STORAGE_PREFIX = 'sdk-workbench';

// ============================================================================
// Storage Keys
// ============================================================================

const KEYS = {
  RECENT_SITES: `${STORAGE_PREFIX}:recent-sites`,
  LAST_CONTAINER: `${STORAGE_PREFIX}:last-container`,
  THEME: `${STORAGE_PREFIX}:theme`,
  SIDEBAR_COLLAPSED: `${STORAGE_PREFIX}:sidebar-collapsed`,
  EDITOR_PREFERENCES: `${STORAGE_PREFIX}:editor-prefs`,
} as const;

// ============================================================================
// Type Definitions
// ============================================================================

export interface RecentSite {
  siteKey: string;
  siteName: string;
  lastAccessed: number;
}

export interface LastContainer {
  [siteKey: string]: string;
}

export type Theme = 'light' | 'dark' | 'system';

export interface EditorPreferences {
  fontSize: number;
  tabSize: number;
  wordWrap: boolean;
  minimap: boolean;
}

// ============================================================================
// Storage Helpers
// ============================================================================

function getItem<T>(key: string, defaultValue: T): T {
  if (typeof window === 'undefined' || !window.localStorage) {
    return defaultValue;
  }
  
  try {
    const item = localStorage.getItem(key);
    if (item === null) {
      return defaultValue;
    }
    return JSON.parse(item) as T;
  } catch {
    return defaultValue;
  }
}

function setItem<T>(key: string, value: T): void {
  if (typeof window === 'undefined' || !window.localStorage) {
    return;
  }
  
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.error('Failed to save to localStorage:', err);
  }
}

function removeItem(key: string): void {
  if (typeof window === 'undefined' || !window.localStorage) {
    return;
  }
  
  try {
    localStorage.removeItem(key);
  } catch (err) {
    console.error('Failed to remove from localStorage:', err);
  }
}

// ============================================================================
// Recent Sites
// ============================================================================

const MAX_RECENT_SITES = 10;

export function getRecentSites(): RecentSite[] {
  return getItem<RecentSite[]>(KEYS.RECENT_SITES, []);
}

export function addRecentSite(siteKey: string, siteName: string): void {
  const sites = getRecentSites();
  
  // Remove existing entry for this site
  const filtered = sites.filter((s) => s.siteKey !== siteKey);
  
  // Add to front
  const updated: RecentSite[] = [
    { siteKey, siteName, lastAccessed: Date.now() },
    ...filtered,
  ].slice(0, MAX_RECENT_SITES);
  
  setItem(KEYS.RECENT_SITES, updated);
}

export function removeRecentSite(siteKey: string): void {
  const sites = getRecentSites();
  const updated = sites.filter((s) => s.siteKey !== siteKey);
  setItem(KEYS.RECENT_SITES, updated);
}

export function clearRecentSites(): void {
  removeItem(KEYS.RECENT_SITES);
}

// ============================================================================
// Last Selected Container
// ============================================================================

export function getLastContainer(siteKey: string): string | null {
  const containers = getItem<LastContainer>(KEYS.LAST_CONTAINER, {});
  return containers[siteKey] || null;
}

export function setLastContainer(siteKey: string, container: string): void {
  const containers = getItem<LastContainer>(KEYS.LAST_CONTAINER, {});
  containers[siteKey] = container;
  setItem(KEYS.LAST_CONTAINER, containers);
}

export function clearLastContainers(): void {
  removeItem(KEYS.LAST_CONTAINER);
}

// ============================================================================
// Theme Preference
// ============================================================================

export function getTheme(): Theme {
  return getItem<Theme>(KEYS.THEME, 'system');
}

export function setTheme(theme: Theme): void {
  setItem(KEYS.THEME, theme);
}

// ============================================================================
// Sidebar State
// ============================================================================

export function getSidebarCollapsed(): boolean {
  return getItem<boolean>(KEYS.SIDEBAR_COLLAPSED, false);
}

export function setSidebarCollapsed(collapsed: boolean): void {
  setItem(KEYS.SIDEBAR_COLLAPSED, collapsed);
}

// ============================================================================
// Editor Preferences
// ============================================================================

const DEFAULT_EDITOR_PREFS: EditorPreferences = {
  fontSize: 14,
  tabSize: 2,
  wordWrap: true,
  minimap: false,
};

export function getEditorPreferences(): EditorPreferences {
  return getItem<EditorPreferences>(KEYS.EDITOR_PREFERENCES, DEFAULT_EDITOR_PREFS);
}

export function setEditorPreferences(prefs: Partial<EditorPreferences>): void {
  const current = getEditorPreferences();
  setItem(KEYS.EDITOR_PREFERENCES, { ...current, ...prefs });
}

// ============================================================================
// Clear All Storage
// ============================================================================

export function clearAllStorage(): void {
  Object.values(KEYS).forEach(removeItem);
}
