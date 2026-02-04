/**
 * Type-safe event emitter for SDK events
 */

import type { SDKEvent, SDKEventType } from '@workbench/types';

// ============================================================================
// Types
// ============================================================================

export type EventCallback = (event: SDKEvent) => void;
export type UnsubscribeFn = () => void;

export interface EventHistoryEntry extends SDKEvent {
  id: string;
}

export interface EventFilter {
  type?: string | string[];
  since?: number;
  until?: number;
  search?: string;
}

// ============================================================================
// SDKEventEmitter Class
// ============================================================================

export class SDKEventEmitter {
  private listeners: Map<string, Set<EventCallback>> = new Map();
  private wildcardListeners: Set<EventCallback> = new Set();
  private history: EventHistoryEntry[] = [];
  private maxHistorySize: number;
  private idCounter = 0;

  constructor(maxHistorySize = 1000) {
    this.maxHistorySize = maxHistorySize;
  }

  /**
   * Subscribe to events
   * @param event Event type or '*' for all events
   * @param callback Callback function
   * @returns Unsubscribe function
   */
  subscribe(event: string | '*', callback: EventCallback): UnsubscribeFn {
    if (event === '*') {
      this.wildcardListeners.add(callback);
      return () => {
        this.wildcardListeners.delete(callback);
      };
    }

    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)!.add(callback);

    return () => {
      const listeners = this.listeners.get(event);
      if (listeners) {
        listeners.delete(callback);
        if (listeners.size === 0) {
          this.listeners.delete(event);
        }
      }
    };
  }

  /**
   * Alias for subscribe
   */
  on(event: string | '*', callback: EventCallback): UnsubscribeFn {
    return this.subscribe(event, callback);
  }

  /**
   * Subscribe to an event only once
   */
  once(event: string, callback: EventCallback): UnsubscribeFn {
    const unsubscribe = this.subscribe(event, (e) => {
      unsubscribe();
      callback(e);
    });
    return unsubscribe;
  }

  /**
   * Emit an event
   */
  emit(type: string, data?: unknown): void {
    const event: SDKEvent = {
      type,
      timestamp: Date.now(),
      data,
    };

    // Add to history
    this.addToHistory(event);

    // Notify specific listeners
    const listeners = this.listeners.get(type);
    if (listeners) {
      listeners.forEach((callback) => {
        try {
          callback(event);
        } catch (err) {
          console.error(`Error in event listener for '${type}':`, err);
        }
      });
    }

    // Notify wildcard listeners
    this.wildcardListeners.forEach((callback) => {
      try {
        callback(event);
      } catch (err) {
        console.error(`Error in wildcard event listener:`, err);
      }
    });
  }

  /**
   * Emit a typed SDK event
   */
  emitTyped(type: SDKEventType, data?: unknown): void {
    this.emit(type, data);
  }

  /**
   * Add event to history
   */
  private addToHistory(event: SDKEvent): void {
    const entry: EventHistoryEntry = {
      ...event,
      id: `evt-${++this.idCounter}`,
    };

    this.history.push(entry);

    // Trim history if needed
    if (this.history.length > this.maxHistorySize) {
      this.history = this.history.slice(-this.maxHistorySize);
    }
  }

  /**
   * Get event history
   */
  getHistory(filter?: EventFilter): EventHistoryEntry[] {
    let result = [...this.history];

    if (filter) {
      if (filter.type) {
        const types = Array.isArray(filter.type) ? filter.type : [filter.type];
        result = result.filter((e) => types.includes(e.type));
      }

      if (filter.since !== undefined) {
        result = result.filter((e) => e.timestamp >= filter.since!);
      }

      if (filter.until !== undefined) {
        result = result.filter((e) => e.timestamp <= filter.until!);
      }

      if (filter.search) {
        const searchLower = filter.search.toLowerCase();
        result = result.filter((e) => {
          const typeMatch = e.type.toLowerCase().includes(searchLower);
          const dataMatch = e.data
            ? JSON.stringify(e.data).toLowerCase().includes(searchLower)
            : false;
          return typeMatch || dataMatch;
        });
      }
    }

    return result;
  }

  /**
   * Get the most recent events
   */
  getRecentEvents(count = 50): EventHistoryEntry[] {
    return this.history.slice(-count);
  }

  /**
   * Clear event history
   */
  clearHistory(): void {
    this.history = [];
  }

  /**
   * Remove all listeners
   */
  removeAllListeners(event?: string): void {
    if (event) {
      this.listeners.delete(event);
    } else {
      this.listeners.clear();
      this.wildcardListeners.clear();
    }
  }

  /**
   * Get listener count
   */
  listenerCount(event?: string): number {
    if (event) {
      return (this.listeners.get(event)?.size || 0) + this.wildcardListeners.size;
    }
    let count = this.wildcardListeners.size;
    this.listeners.forEach((listeners) => {
      count += listeners.size;
    });
    return count;
  }

  /**
   * Get all registered event types
   */
  eventTypes(): string[] {
    return Array.from(this.listeners.keys());
  }

  /**
   * Set maximum history size
   */
  setMaxHistorySize(size: number): void {
    this.maxHistorySize = size;
    if (this.history.length > size) {
      this.history = this.history.slice(-size);
    }
  }
}

// Export singleton instance
export const sdkEvents = new SDKEventEmitter();
