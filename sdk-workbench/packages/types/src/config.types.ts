/**
 * SDK Configuration types
 */

import type { SDKModules } from "./sdk.types";
import type { Story } from "./story.types";

// ============================================================================
// Main Configuration
// ============================================================================

/** Complete SDK configuration */
export interface SDKConfig {
  siteKey: string;
  container: string;
  version: string;
  region: "US" | "EMEA";

  modules: Partial<SDKModules>;
  stories: Story[];
  properties: PropertyDefinition[];
  pagenames: PagenameDefinition[];

  customCode?: string;
  customCSS?: string;

  integrations?: IntegrationConfig[];

  /** Sandbox metadata (when in sandbox mode) */
  _sandboxMeta?: {
    forkedFrom: string;
    forkedAt: number;
    owner: string;
    expiresAt?: number;
  };
}

// ============================================================================
// Property Definitions
// ============================================================================

/** Custom Property (CPP) definition */
export interface PropertyDefinition {
  id: string;
  name: string;
  type: "static" | "dataLayer" | "javascript" | "cookie" | "url" | "meta";

  /** For dataLayer type - path to data (e.g., "user.id") */
  path?: string;

  /** For javascript type - JS expression to evaluate */
  expression?: string;

  /** For cookie type - cookie name to read */
  cookieName?: string;

  /** For url type - URL parameter name */
  urlParam?: string;

  /** For meta type - meta tag name */
  metaName?: string;

  /** Default value if property cannot be resolved */
  defaultValue?: unknown;

  /** Transform to apply after resolution */
  transform?: "lowercase" | "uppercase" | "trim" | "number" | "boolean";

  // Metadata
  description?: string;
  createdAt?: number;
  updatedAt?: number;
}

// ============================================================================
// Pagename Definitions
// ============================================================================

/** URL pattern matching rule */
export interface PagenameDefinition {
  id: string;
  name: string;
  pattern: string;
  type: "exact" | "contains" | "startsWith" | "endsWith" | "regexp";
  priority?: number;

  // Metadata
  description?: string;
  createdAt?: number;
  updatedAt?: number;
}

// ============================================================================
// Integration Configuration
// ============================================================================

/** Third-party integration configuration */
export interface IntegrationConfig {
  type: "googleAnalytics" | "adobeAnalytics" | "segment" | "custom";
  enabled: boolean;
  config: Record<string, unknown>;
}
