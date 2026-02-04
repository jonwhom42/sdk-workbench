/**
 * IndexedDB database layer using idb library
 */

import { openDB, DBSchema, IDBPDatabase } from 'idb';
import type {
  Site,
  Container,
  SDKConfig,
} from '@workbench/types';

// ============================================================================
// Database Schema
// ============================================================================

/** History entry for tracking config changes */
export interface HistoryEntry {
  id: string;
  siteKey: string;
  container: string;
  timestamp: number;
  action: 'create' | 'update' | 'delete' | 'promote';
  entityType: 'story' | 'property' | 'pagename' | 'config';
  entityId?: string;
  previousValue?: unknown;
  newValue?: unknown;
  message?: string;
}

interface WorkbenchDBSchema extends DBSchema {
  sites: {
    key: string;
    value: Site;
    indexes: {
      'by-workgroup': string;
      'by-status': string;
    };
  };
  containers: {
    key: string;
    value: Container;
    indexes: {
      'by-siteKey': string;
      'by-type': string;
    };
  };
  configs: {
    key: string;
    value: SDKConfig;
    indexes: {
      'by-siteKey': string;
    };
  };
  history: {
    key: string;
    value: HistoryEntry;
    indexes: {
      'by-siteKey': string;
      'by-container': string;
      'by-timestamp': number;
    };
  };
}

const DB_NAME = 'sdk-workbench';
const DB_VERSION = 1;

let dbInstance: IDBPDatabase<WorkbenchDBSchema> | null = null;

export async function getDatabase(): Promise<IDBPDatabase<WorkbenchDBSchema>> {
  if (dbInstance) {
    return dbInstance;
  }

  dbInstance = await openDB<WorkbenchDBSchema>(DB_NAME, DB_VERSION, {
    upgrade(db, oldVersion) {
      if (oldVersion < 1) {
        const sitesStore = db.createObjectStore('sites', { keyPath: 'siteKey' });
        sitesStore.createIndex('by-workgroup', 'workgroupId');
        sitesStore.createIndex('by-status', 'status');

        const containersStore = db.createObjectStore('containers', {
          keyPath: ['siteKey', 'name'],
        });
        containersStore.createIndex('by-siteKey', 'siteKey');
        containersStore.createIndex('by-type', 'type');

        const configsStore = db.createObjectStore('configs', {
          keyPath: ['siteKey', 'container'],
        });
        configsStore.createIndex('by-siteKey', 'siteKey');

        const historyStore = db.createObjectStore('history', { keyPath: 'id' });
        historyStore.createIndex('by-siteKey', 'siteKey');
        historyStore.createIndex('by-container', 'container');
        historyStore.createIndex('by-timestamp', 'timestamp');
      }
    },
    blocked() {
      console.warn('Database upgrade blocked. Close other tabs.');
    },
    blocking() {
      dbInstance?.close();
      dbInstance = null;
    },
    terminated() {
      dbInstance = null;
    },
  });

  return dbInstance;
}

export async function closeDatabase(): Promise<void> {
  if (dbInstance) {
    dbInstance.close();
    dbInstance = null;
  }
}

export async function deleteDatabase(): Promise<void> {
  await closeDatabase();
  await indexedDB.deleteDatabase(DB_NAME);
}

export function generateId(): string {
  return Date.now().toString(36) + '-' + Math.random().toString(36).substring(2, 9);
}

export function createConfigKey(siteKey: string, container: string): [string, string] {
  return [siteKey, container];
}

export async function getAllSites(): Promise<Site[]> {
  const db = await getDatabase();
  return db.getAll('sites');
}

export async function getSiteByKey(siteKey: string): Promise<Site | undefined> {
  const db = await getDatabase();
  return db.get('sites', siteKey);
}

export async function getSitesByWorkgroup(workgroupId: string): Promise<Site[]> {
  const db = await getDatabase();
  return db.getAllFromIndex('sites', 'by-workgroup', workgroupId);
}

export async function putSite(site: Site): Promise<void> {
  const db = await getDatabase();
  await db.put('sites', site);
}

export async function deleteSite(siteKey: string): Promise<void> {
  const db = await getDatabase();
  await db.delete('sites', siteKey);
}

export async function getContainersBySite(siteKey: string): Promise<Container[]> {
  const db = await getDatabase();
  return db.getAllFromIndex('containers', 'by-siteKey', siteKey);
}

export async function getContainer(
  siteKey: string,
  containerName: string
): Promise<Container | undefined> {
  const db = await getDatabase();
  return db.get('containers', createConfigKey(siteKey, containerName));
}

export async function putContainer(container: Container): Promise<void> {
  const db = await getDatabase();
  await db.put('containers', container);
}

export async function deleteContainer(siteKey: string, containerName: string): Promise<void> {
  const db = await getDatabase();
  await db.delete('containers', createConfigKey(siteKey, containerName));
}

export async function getConfig(siteKey: string, container: string): Promise<SDKConfig | undefined> {
  const db = await getDatabase();
  return db.get('configs', createConfigKey(siteKey, container));
}

export async function getConfigsBySite(siteKey: string): Promise<SDKConfig[]> {
  const db = await getDatabase();
  return db.getAllFromIndex('configs', 'by-siteKey', siteKey);
}

export async function putConfig(config: SDKConfig): Promise<void> {
  const db = await getDatabase();
  await db.put('configs', config);
}

export async function deleteConfig(siteKey: string, container: string): Promise<void> {
  const db = await getDatabase();
  await db.delete('configs', createConfigKey(siteKey, container));
}

export async function addHistoryEntry(entry: HistoryEntry): Promise<void> {
  const db = await getDatabase();
  await db.add('history', entry);
}

export async function getHistoryBySite(siteKey: string): Promise<HistoryEntry[]> {
  const db = await getDatabase();
  return db.getAllFromIndex('history', 'by-siteKey', siteKey);
}

export async function getHistoryByContainer(
  siteKey: string,
  container: string
): Promise<HistoryEntry[]> {
  const db = await getDatabase();
  const allHistory = await db.getAllFromIndex('history', 'by-siteKey', siteKey);
  return allHistory.filter((h) => h.container === container);
}

export async function clearHistory(siteKey: string): Promise<void> {
  const db = await getDatabase();
  const tx = db.transaction('history', 'readwrite');
  const index = tx.store.index('by-siteKey');
  let cursor = await index.openCursor(siteKey);
  while (cursor) {
    await cursor.delete();
    cursor = await cursor.continue();
  }
  await tx.done;
}

export async function isDatabaseSeeded(): Promise<boolean> {
  const db = await getDatabase();
  const sites = await db.count('sites');
  return sites > 0;
}

export type { WorkbenchDBSchema };
