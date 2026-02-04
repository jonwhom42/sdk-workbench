/**
 * SDK Bridge - Connects to Verint Unified WebSDK or mock API
 */

import type {
  UnifiedSDK,
  SDKData,
  SDKConfig,
  SDKEvent,
  DeviceInfo,
  BrowserInfo,
  VisitorInfo,
} from '@workbench/types';

import { SDKEventEmitter } from './events';

// ============================================================================
// Types
// ============================================================================

export type BridgeMode = 'live' | 'mock' | 'hybrid';

export interface BridgeConfig {
  mode: BridgeMode;
  pollInterval?: number;
  timeout?: number;
  mockApiEndpoint?: string;
}

export interface BridgeState {
  connected: boolean;
  mode: BridgeMode;
  sdkDetected: boolean;
  sdkVersion?: string;
  siteKey?: string;
  container?: string;
  lastError?: Error;
}

type EventCallback = (event: SDKEvent) => void;
type UnsubscribeFn = () => void;

// ============================================================================
// Window augmentation for SDK
// ============================================================================

declare global {
  interface Window {
    vfs?: UnifiedSDK;
    verintXM?: UnifiedSDK;
    __SDK_WORKBENCH_BRIDGE__?: SDKBridge;
  }
}

// ============================================================================
// Default mock data
// ============================================================================

function createMockSDKData(): SDKData {
  return {
    siteKey: 'mock-site',
    container: 'draft',
    sdkVersion: '2.5.0-mock',
    url: typeof window !== 'undefined' ? window.location.href : 'http://localhost',
    referrer: typeof document !== 'undefined' ? document.referrer : '',
    pagename: 'default',
    device: detectDevice(),
    browser: detectBrowser(),
    visitor: createMockVisitor(),
    properties: {},
  };
}

function detectDevice(): DeviceInfo {
  if (typeof window === 'undefined') {
    return { type: 'desktop', os: 'unknown', osVersion: '' };
  }

  const ua = navigator.userAgent;
  let type: 'desktop' | 'tablet' | 'mobile' = 'desktop';
  
  if (/Mobi|Android/i.test(ua)) {
    type = /Tablet|iPad/i.test(ua) ? 'tablet' : 'mobile';
  }

  let os = 'unknown';
  let osVersion = '';
  
  if (/Windows/i.test(ua)) {
    os = 'Windows';
    const match = ua.match(/Windows NT ([\d.]+)/);
    if (match) osVersion = match[1];
  } else if (/Mac OS X/i.test(ua)) {
    os = 'macOS';
    const match = ua.match(/Mac OS X ([\d_]+)/);
    if (match) osVersion = match[1].replace(/_/g, '.');
  } else if (/Linux/i.test(ua)) {
    os = 'Linux';
  } else if (/Android/i.test(ua)) {
    os = 'Android';
    const match = ua.match(/Android ([\d.]+)/);
    if (match) osVersion = match[1];
  } else if (/iOS|iPhone|iPad/i.test(ua)) {
    os = 'iOS';
    const match = ua.match(/OS ([\d_]+)/);
    if (match) osVersion = match[1].replace(/_/g, '.');
  }

  return { type, os, osVersion };
}

function detectBrowser(): BrowserInfo {
  if (typeof window === 'undefined') {
    return { name: 'unknown', version: '', language: 'en' };
  }

  const ua = navigator.userAgent;
  let name = 'unknown';
  let version = '';

  if (/Chrome/i.test(ua) && !/Edg/i.test(ua)) {
    name = 'Chrome';
    const match = ua.match(/Chrome\/([\d.]+)/);
    if (match) version = match[1];
  } else if (/Firefox/i.test(ua)) {
    name = 'Firefox';
    const match = ua.match(/Firefox\/([\d.]+)/);
    if (match) version = match[1];
  } else if (/Safari/i.test(ua) && !/Chrome/i.test(ua)) {
    name = 'Safari';
    const match = ua.match(/Version\/([\d.]+)/);
    if (match) version = match[1];
  } else if (/Edg/i.test(ua)) {
    name = 'Edge';
    const match = ua.match(/Edg\/([\d.]+)/);
    if (match) version = match[1];
  }

  return {
    name,
    version,
    language: navigator.language || 'en',
  };
}

function createMockVisitor(): VisitorInfo {
  const now = Date.now();
  return {
    id: 'mock-visitor-' + Math.random().toString(36).substring(2, 9),
    sessionId: 'mock-session-' + Math.random().toString(36).substring(2, 9),
    pageViews: 1,
    sessionPageViews: 1,
    firstVisit: now,
    lastVisit: now,
    isNewVisitor: true,
  };
}


// ============================================================================
// SDKBridge Class
// ============================================================================

export class SDKBridge {
  private state: BridgeState;
  private config: BridgeConfig;
  private sdk: UnifiedSDK | null = null;
  private mockData: SDKData | null = null;
  private mockConfig: SDKConfig | null = null;
  private events: SDKEventEmitter;
  private sdkUnsubscribes: UnsubscribeFn[] = [];
  private pollTimer: ReturnType<typeof setInterval> | null = null;

  constructor(config: Partial<BridgeConfig> = {}) {
    this.config = {
      mode: config.mode || 'hybrid',
      pollInterval: config.pollInterval || 1000,
      timeout: config.timeout || 5000,
      mockApiEndpoint: config.mockApiEndpoint,
    };

    this.state = {
      connected: false,
      mode: this.config.mode,
      sdkDetected: false,
    };

    this.events = new SDKEventEmitter();

    // Register globally for debugging
    if (typeof window !== 'undefined') {
      window.__SDK_WORKBENCH_BRIDGE__ = this;
    }
  }

  // ==========================================================================
  // Connection Management
  // ==========================================================================

  /**
   * Connect to SDK or initialize mock mode
   */
  async connect(): Promise<boolean> {
    try {
      // Try to detect real SDK
      const sdk = this.detectSDK();
      
      if (sdk) {
        this.sdk = sdk;
        this.state.sdkDetected = true;
        this.state.sdkVersion = sdk.version;
        this.state.siteKey = sdk.siteKey;
        this.state.container = sdk.container;

        // Subscribe to SDK events
        this.subscribeToSDKEvents();

        if (this.config.mode === 'live' || this.config.mode === 'hybrid') {
          this.state.connected = true;
          this.state.mode = this.config.mode;
          this.events.emit('bridge:connected', { mode: this.state.mode, sdk: true });
          return true;
        }
      }

      // Fall back to mock mode if SDK not detected or in mock mode
      if (this.config.mode === 'mock' || (this.config.mode === 'hybrid' && !sdk)) {
        this.initMockMode();
        this.state.connected = true;
        this.state.mode = sdk ? 'hybrid' : 'mock';
        this.events.emit('bridge:connected', { mode: this.state.mode, sdk: !!sdk });
        return true;
      }

      // Live mode requested but no SDK
      if (this.config.mode === 'live' && !sdk) {
        this.state.lastError = new Error('SDK not detected and live mode requested');
        this.events.emit('bridge:error', { error: this.state.lastError });
        return false;
      }

      return false;
    } catch (err) {
      this.state.lastError = err as Error;
      this.events.emit('bridge:error', { error: err });
      return false;
    }
  }

  /**
   * Disconnect from SDK
   */
  disconnect(): void {
    // Unsubscribe from SDK events
    this.sdkUnsubscribes.forEach((unsub) => unsub());
    this.sdkUnsubscribes = [];

    // Stop polling
    if (this.pollTimer) {
      clearInterval(this.pollTimer);
      this.pollTimer = null;
    }

    this.sdk = null;
    this.mockData = null;
    this.mockConfig = null;
    this.state.connected = false;
    this.state.sdkDetected = false;

    this.events.emit('bridge:disconnected');
  }

  /**
   * Check if bridge is connected
   */
  isConnected(): boolean {
    return this.state.connected;
  }

  /**
   * Get current state
   */
  getState(): BridgeState {
    return { ...this.state };
  }

  // ==========================================================================
  // Mode Management
  // ==========================================================================

  /**
   * Get current mode
   */
  getMode(): BridgeMode {
    return this.state.mode;
  }

  /**
   * Set bridge mode
   */
  setMode(mode: BridgeMode): void {
    const oldMode = this.state.mode;
    this.config.mode = mode;
    
    if (this.state.connected) {
      // Re-evaluate connection based on new mode
      if (mode === 'live' && !this.sdk) {
        this.state.connected = false;
        this.state.lastError = new Error('Cannot switch to live mode - SDK not detected');
        this.events.emit('bridge:error', { error: this.state.lastError });
      } else if (mode === 'mock') {
        if (!this.mockData) {
          this.initMockMode();
        }
        this.state.mode = 'mock';
      } else {
        this.state.mode = mode;
      }
    }

    if (this.state.mode !== oldMode) {
      this.events.emit('bridge:mode-changed', { from: oldMode, to: this.state.mode });
    }
  }

  // ==========================================================================
  // SDK Detection
  // ==========================================================================

  /**
   * Detect SDK on window
   */
  private detectSDK(): UnifiedSDK | null {
    if (typeof window === 'undefined') {
      return null;
    }

    // Check common SDK global names
    const sdk = window.vfs || window.verintXM;
    
    if (sdk && typeof sdk.getData === 'function') {
      return sdk;
    }

    return null;
  }

  /**
   * Subscribe to real SDK events
   */
  private subscribeToSDKEvents(): void {
    if (!this.sdk) return;

    const unsub = this.sdk.subscribe('*', (event) => {
      // Forward SDK events through our emitter
      this.events.emit(`sdk:${event.type}`, event.data);
    });

    this.sdkUnsubscribes.push(unsub);
  }

  // ==========================================================================
  // Mock Mode
  // ==========================================================================

  /**
   * Initialize mock mode
   */
  private initMockMode(): void {
    this.mockData = createMockSDKData();
    this.mockConfig = {
      siteKey: this.mockData.siteKey,
      container: this.mockData.container,
      version: '1',
      region: 'US',
      modules: {},
      stories: [],
      properties: [],
      pagenames: [],
    };

    // Update state
    this.state.siteKey = this.mockData.siteKey;
    this.state.container = this.mockData.container;
  }

  /**
   * Set mock config (for testing)
   */
  setMockConfig(config: SDKConfig): void {
    this.mockConfig = config;
    this.mockData = {
      ...createMockSDKData(),
      siteKey: config.siteKey,
      container: config.container,
    };
    this.state.siteKey = config.siteKey;
    this.state.container = config.container;
    this.events.emit('config:loaded', { config });
  }

  /**
   * Update mock data
   */
  updateMockData(updates: Partial<SDKData>): void {
    if (this.mockData) {
      this.mockData = { ...this.mockData, ...updates };
      this.events.emit('data:updated', { data: this.mockData });
    }
  }


  // ==========================================================================
  // Data Access
  // ==========================================================================

  /**
   * Get current SDK data
   */
  getData(): SDKData | null {
    if (!this.state.connected) {
      return null;
    }

    // In live/hybrid mode with SDK, get real data
    if ((this.state.mode === 'live' || this.state.mode === 'hybrid') && this.sdk) {
      try {
        return this.sdk.getData();
      } catch (err) {
        console.error('Error getting SDK data:', err);
        // Fall back to mock in hybrid mode
        if (this.state.mode === 'hybrid' && this.mockData) {
          return this.mockData;
        }
        return null;
      }
    }

    // Mock mode
    return this.mockData;
  }

  /**
   * Get current config
   */
  getConfig(): SDKConfig | null {
    if (!this.state.connected) {
      return null;
    }

    // In live/hybrid mode with SDK, get real config
    if ((this.state.mode === 'live' || this.state.mode === 'hybrid') && this.sdk) {
      try {
        return this.sdk.modules.config?.getData() || null;
      } catch (err) {
        console.error('Error getting SDK config:', err);
        // Fall back to mock in hybrid mode
        if (this.state.mode === 'hybrid' && this.mockConfig) {
          return this.mockConfig;
        }
        return null;
      }
    }

    // Mock mode
    return this.mockConfig;
  }

  /**
   * Get the raw SDK object (if available)
   */
  getRawSDK(): UnifiedSDK | null {
    return this.sdk;
  }

  // ==========================================================================
  // Event Subscription
  // ==========================================================================

  /**
   * Subscribe to bridge events
   */
  subscribe(event: string | '*', callback: EventCallback): UnsubscribeFn {
    return this.events.subscribe(event, callback);
  }

  /**
   * Alias for subscribe
   */
  on(event: string | '*', callback: EventCallback): UnsubscribeFn {
    return this.subscribe(event, callback);
  }

  /**
   * Emit an event
   */
  emit(type: string, data?: unknown): void {
    this.events.emit(type, data);
  }

  /**
   * Get event history
   */
  getEventHistory(filter?: Parameters<SDKEventEmitter['getHistory']>[0]) {
    return this.events.getHistory(filter);
  }

  // ==========================================================================
  // QA Module Integration
  // ==========================================================================

  /**
   * Inject config via QA module
   */
  injectConfig(config: SDKConfig): boolean {
    if (this.sdk?.modules?.qa) {
      try {
        this.sdk.modules.qa.testConfig(config);
        this.events.emit('config:injected', { config });
        return true;
      } catch (err) {
        console.error('Error injecting config:', err);
        this.events.emit('bridge:error', { error: err });
        return false;
      }
    }

    // In mock mode, just set the mock config
    if (this.state.mode === 'mock' || this.state.mode === 'hybrid') {
      this.setMockConfig(config);
      return true;
    }

    return false;
  }

  /**
   * Override container
   */
  overrideContainer(container: string): boolean {
    if (this.sdk?.modules?.qa) {
      try {
        this.sdk.modules.qa.overrideContainer(container);
        this.state.container = container;
        this.events.emit('container:overridden', { container });
        return true;
      } catch (err) {
        console.error('Error overriding container:', err);
        return false;
      }
    }

    // In mock mode, just update the state
    if (this.mockData) {
      this.mockData.container = container;
      this.state.container = container;
      return true;
    }

    return false;
  }

  /**
   * Reset SDK state
   */
  resetState(): void {
    if (this.sdk?.modules?.qa) {
      try {
        this.sdk.modules.qa.resetState();
        this.events.emit('state:reset');
      } catch (err) {
        console.error('Error resetting state:', err);
      }
    }

    // Reset mock data
    if (this.mockData) {
      this.mockData = createMockSDKData();
    }
  }

  /**
   * Get debug data from QA module
   */
  getDebugData() {
    if (this.sdk?.modules?.qa) {
      try {
        return this.sdk.modules.qa.getDebugData();
      } catch (err) {
        console.error('Error getting debug data:', err);
        return null;
      }
    }

    // Return mock debug data
    return {
      config: this.mockConfig,
      state: this.mockData,
      stories: [],
      events: this.events.getHistory(),
      cookies: {},
      errors: [],
    };
  }

  // ==========================================================================
  // Utility Methods
  // ==========================================================================

  /**
   * Wait for SDK to be ready
   */
  async waitForSDK(timeout?: number): Promise<boolean> {
    const maxWait = timeout || this.config.timeout || 5000;
    const startTime = Date.now();

    return new Promise((resolve) => {
      const check = () => {
        if (this.detectSDK()) {
          resolve(true);
          return;
        }

        if (Date.now() - startTime >= maxWait) {
          resolve(false);
          return;
        }

        setTimeout(check, 100);
      };

      check();
    });
  }

  /**
   * Start polling for SDK
   */
  startPolling(): void {
    if (this.pollTimer) return;

    this.pollTimer = setInterval(() => {
      if (!this.state.sdkDetected) {
        const sdk = this.detectSDK();
        if (sdk) {
          this.sdk = sdk;
          this.state.sdkDetected = true;
          this.state.sdkVersion = sdk.version;
          this.subscribeToSDKEvents();
          this.events.emit('sdk:detected', { version: sdk.version });
        }
      }
    }, this.config.pollInterval);
  }

  /**
   * Stop polling
   */
  stopPolling(): void {
    if (this.pollTimer) {
      clearInterval(this.pollTimer);
      this.pollTimer = null;
    }
  }
}

// Export singleton instance
let bridgeInstance: SDKBridge | null = null;

export function getSDKBridge(config?: Partial<BridgeConfig>): SDKBridge {
  if (!bridgeInstance) {
    bridgeInstance = new SDKBridge(config);
  }
  return bridgeInstance;
}

export function resetSDKBridge(): void {
  if (bridgeInstance) {
    bridgeInstance.disconnect();
    bridgeInstance = null;
  }
}

export const sdkBridge = {
  get instance() {
    return getSDKBridge();
  },
  connect: (config?: Partial<BridgeConfig>) => getSDKBridge(config).connect(),
  disconnect: () => bridgeInstance?.disconnect(),
  isConnected: () => bridgeInstance?.isConnected() ?? false,
  getMode: () => bridgeInstance?.getMode() ?? 'mock',
  setMode: (mode: BridgeMode) => bridgeInstance?.setMode(mode),
  getData: () => bridgeInstance?.getData() ?? null,
  getConfig: () => bridgeInstance?.getConfig() ?? null,
  subscribe: (event: string | '*', callback: EventCallback) => 
    bridgeInstance?.subscribe(event, callback) ?? (() => {}),
  emit: (type: string, data?: unknown) => bridgeInstance?.emit(type, data),
};
