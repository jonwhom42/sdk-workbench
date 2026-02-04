/**
 Network Interceptor - Intercepts fetch/XHR for SDK config endpoints
 */

import type { SDKConfig } from '@workbench/types';

export interface InterceptorConfig {
  patterns: RegExp[];
  logging?: boolean;
  maxLogSize?: number;
}

export interface InterceptedRequest {
  id: string;
  url: string;
  method: string;
  timestamp: number;
  intercepted: boolean;
  overridden: boolean;
  responseStatus?: number;
  duration?: number;
}

export type InterceptHandler = (url: string, config: SDKConfig | null) => SDKConfig | null;

const DEFAULT_PATTERNS = [
  /\/api\/config/,
  /\/v\d+\/config/,
  /config\.json(\?|$)/,
  /verint.*config/i,
  /foresee.*config/i,
];

export class NetworkInterceptor {
  private config: InterceptorConfig;
  private enabled = false;
  private configOverride: SDKConfig | null = null;
  private customHandler: InterceptHandler | null = null;
  private requestLog: InterceptedRequest[] = [];
  private idCounter = 0;

  private originalFetch: typeof fetch | null = null;
  private originalXHROpen: typeof XMLHttpRequest.prototype.open | null = null;
  private originalXHRSend: typeof XMLHttpRequest.prototype.send | null = null;

  constructor(config: Partial<InterceptorConfig> = {}) {
    this.config = {
      patterns: config.patterns || DEFAULT_PATTERNS,
      logging: config.logging ?? true,
      maxLogSize: config.maxLogSize || 100,
    };
  }

  enable(): void {
    if (this.enabled || typeof window === 'undefined') return;
    this.interceptFetch();
    this.interceptXHR();
    this.enabled = true;
  }

  disable(): void {
    if (!this.enabled) return;
    this.restoreFetch();
    this.restoreXHR();
    this.enabled = false;
  }

  isEnabled(): boolean {
    return this.enabled;
  }

  setConfigOverride(config: SDKConfig | null): void {
    this.configOverride = config;
  }

  getConfigOverride(): SDKConfig | null {
    return this.configOverride;
  }

  setHandler(handler: InterceptHandler | null): void {
    this.customHandler = handler;
  }

  addPattern(pattern: RegExp): void {
    this.config.patterns.push(pattern);
  }

  removePattern(pattern: RegExp): void {
    this.config.patterns = this.config.patterns.filter(
      (p) => p.source !== pattern.source
    );
  }

  matchesPattern(url: string): boolean {
    return this.config.patterns.some((pattern) => pattern.test(url));
  }

  getRequestLog(): InterceptedRequest[] {
    return [...this.requestLog];
  }

  clearRequestLog(): void {
    this.requestLog = [];
  }

  private logRequest(request: InterceptedRequest): void {
    if (!this.config.logging) return;
    this.requestLog.push(request);
    if (this.requestLog.length > (this.config.maxLogSize || 100)) {
      this.requestLog = this.requestLog.slice(-this.config.maxLogSize!);
    }
  }

  private interceptFetch(): void {
    if (typeof window === 'undefined' || !window.fetch) return;

    this.originalFetch = window.fetch.bind(window);
    const self = this;

    window.fetch = async function(
      input: RequestInfo | URL,
      init?: RequestInit
    ): Promise<Response> {
      const url = typeof input === 'string'
        ? input
        : input instanceof URL
          ? input.href
          : input.url;
      const method = init?.method || 'GET';
      const startTime = Date.now();
      const requestId = 'req-' + String(++self.idCounter);

      const isMatch = self.matchesPattern(url);

      const logEntry: InterceptedRequest = {
        id: requestId,
        url,
        method,
        timestamp: startTime,
        intercepted: isMatch,
        overridden: false,
      };

      if (isMatch && (self.configOverride || self.customHandler)) {
        let responseConfig = self.configOverride;

        if (self.customHandler) {
          responseConfig = self.customHandler(url, self.configOverride);
        }

        if (responseConfig) {
          logEntry.overridden = true;
          logEntry.responseStatus = 200;
          logEntry.duration = Date.now() - startTime;
          self.logRequest(logEntry);

          return new Response(JSON.stringify(responseConfig), {
            status: 200,
            statusText: 'OK',
            headers: {
              'Content-Type': 'application/json',
              'X-Intercepted-By': 'SDK-Workbench',
            },
          });
        }
      }

      try {
        const response = await self.originalFetch!(input, init);
        logEntry.responseStatus = response.status;
        logEntry.duration = Date.now() - startTime;
        self.logRequest(logEntry);
        return response;
      } catch (err) {
        logEntry.duration = Date.now() - startTime;
        self.logRequest(logEntry);
        throw err;
      }
    };
  }

  private restoreFetch(): void {
    if (this.originalFetch && typeof window !== 'undefined') {
      window.fetch = this.originalFetch;
      this.originalFetch = null;
    }
  }

  private interceptXHR(): void {
    if (typeof window === 'undefined' || !window.XMLHttpRequest) return;

    this.originalXHROpen = XMLHttpRequest.prototype.open;
    this.originalXHRSend = XMLHttpRequest.prototype.send;
    const self = this;

    XMLHttpRequest.prototype.open = function(
      method: string,
      url: string | URL,
      async: boolean = true,
      username?: string | null,
      password?: string | null
    ) {
      const xhrData = this as unknown as Record<string, unknown>;
      xhrData.__workbench_url = url.toString();
      xhrData.__workbench_method = method;
      xhrData.__workbench_startTime = Date.now();
      xhrData.__workbench_requestId = 'xhr-' + String(++self.idCounter);

      return self.originalXHROpen!.call(this, method, url, async, username, password);
    };

    XMLHttpRequest.prototype.send = function(
      body?: Document | XMLHttpRequestBodyInit | null
    ) {
      const xhr = this;
      const xhrData = xhr as unknown as Record<string, unknown>;
      const url = xhrData.__workbench_url as string;
      const method = xhrData.__workbench_method as string;
      const startTime = xhrData.__workbench_startTime as number;
      const requestId = xhrData.__workbench_requestId as string;

      const isMatch = self.matchesPattern(url);

      const logEntry: InterceptedRequest = {
        id: requestId,
        url,
        method,
        timestamp: startTime,
        intercepted: isMatch,
        overridden: false,
      };

      if (isMatch && (self.configOverride || self.customHandler)) {
        let responseConfig = self.configOverride;

        if (self.customHandler) {
          responseConfig = self.customHandler(url, self.configOverride);
        }

        if (responseConfig) {
          logEntry.overridden = true;
          logEntry.responseStatus = 200;
          logEntry.duration = Date.now() - startTime;
          self.logRequest(logEntry);

          Object.defineProperty(xhr, 'readyState', { value: 4 });
          Object.defineProperty(xhr, 'status', { value: 200 });
          Object.defineProperty(xhr, 'statusText', { value: 'OK' });
          Object.defineProperty(xhr, 'responseText', {
            value: JSON.stringify(responseConfig),
          });
          Object.defineProperty(xhr, 'response', {
            value: JSON.stringify(responseConfig),
          });

          setTimeout(() => {
            xhr.dispatchEvent(new Event('readystatechange'));
            xhr.dispatchEvent(new Event('load'));
          }, 0);

          return;
        }
      }

      xhr.addEventListener('loadend', () => {
        logEntry.responseStatus = xhr.status;
        logEntry.duration = Date.now() - startTime;
        self.logRequest(logEntry);
      });

      return self.originalXHRSend!.call(this, body);
    };
  }

  private restoreXHR(): void {
    if (typeof window === 'undefined') return;

    if (this.originalXHROpen) {
      XMLHttpRequest.prototype.open = this.originalXHROpen;
      this.originalXHROpen = null;
    }
    if (this.originalXHRSend) {
      XMLHttpRequest.prototype.send = this.originalXHRSend;
      this.originalXHRSend = null;
    }
  }
}

export const networkInterceptor = new NetworkInterceptor();
