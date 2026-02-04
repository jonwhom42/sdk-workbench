/**
 * API types for Configurator and Mock API
 */

import type { SDKConfig, PropertyDefinition, PagenameDefinition } from "./config.types";
import type { Story } from "./story.types";

// ============================================================================
// Site Types
// ============================================================================

/** Site/Project information */
export interface Site {
  siteKey: string;
  siteName: string;
  workgroup: string;
  workgroupId: string;
  containers: string[];
  region: "US" | "EMEA";
  createdAt: number;
  updatedAt?: number;
  sdkVersion?: string;
  status: "active" | "inactive";
}

// ============================================================================
// Container Types
// ============================================================================

/** Configuration container */
export interface Container {
  name: string;
  siteKey: string;
  type: "live" | "draft" | "sandbox";
  /** For sandbox containers */
  owner?: string;
  createdAt: number;
  updatedAt: number;
  promotedFrom?: string;
  promotedAt?: number;
}

// ============================================================================
// User Types
// ============================================================================

/** User information */
export interface User {
  id: string;
  email: string;
  name: string;
  role: "admin" | "editor" | "viewer";
  workgroups: string[];
  permissions: Permission[];
  createdAt: number;
  lastLogin?: number;
}

/** Permission entry */
export interface Permission {
  siteKey: string;
  level: "read" | "write" | "admin";
}

// ============================================================================
// API Request/Response Types
// ============================================================================

/** Standard API response wrapper */
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: ApiError;
  meta?: {
    total?: number;
    page?: number;
    limit?: number;
  };
}

/** API error object */
export interface ApiError {
  code: string;
  message: string;
  details?: unknown;
}

// ============================================================================
// List Sites
// ============================================================================

export interface ListSitesRequest {
  workgroup?: string;
  limit?: number;
  offset?: number;
}

export interface ListSitesResponse {
  sites: Site[];
  total: number;
}

// ============================================================================
// Get Config
// ============================================================================

export interface GetConfigRequest {
  siteKey: string;
  container: string;
}

export type GetConfigResponse = SDKConfig;

// ============================================================================
// Update Config
// ============================================================================

export interface UpdateConfigRequest {
  siteKey: string;
  container: string;
  config: Partial<SDKConfig>;
  /** Change description */
  message?: string;
}

export interface UpdateConfigResponse {
  config: SDKConfig;
  version: number;
}

// ============================================================================
// Story CRUD
// ============================================================================

export interface CreateStoryRequest {
  siteKey: string;
  container: string;
  story: Omit<Story, "id" | "createdAt">;
}

export interface UpdateStoryRequest {
  siteKey: string;
  container: string;
  storyId: string;
  updates: Partial<Story>;
}

export interface DeleteStoryRequest {
  siteKey: string;
  container: string;
  storyId: string;
}

// ============================================================================
// Diff
// ============================================================================

export interface DiffRequest {
  siteKey: string;
  source: string;
  target: string;
}

export interface DiffResponse {
  stories: {
    added: Story[];
    removed: Story[];
    modified: Array<{ source: Story; target: Story; changes: string[] }>;
  };
  properties: {
    added: PropertyDefinition[];
    removed: PropertyDefinition[];
    modified: Array<{
      source: PropertyDefinition;
      target: PropertyDefinition;
    }>;
  };
  pagenames: {
    added: PagenameDefinition[];
    removed: PagenameDefinition[];
    modified: Array<{
      source: PagenameDefinition;
      target: PagenameDefinition;
    }>;
  };
  customCode: { changed: boolean; diff?: string };
  customCSS: { changed: boolean; diff?: string };
}

// ============================================================================
// Validation
// ============================================================================

export interface ValidateStoryRequest {
  story: Story;
}

export interface ValidateConfigRequest {
  config: SDKConfig;
}

export interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
  warnings: ValidationWarning[];
}

export interface ValidationError {
  path: string;
  message: string;
  code: string;
}

export interface ValidationWarning {
  path: string;
  message: string;
  suggestion?: string;
}

// ============================================================================
// Promotion
// ============================================================================

export interface PromoteRequest {
  siteKey: string;
  source: string;
  target: string;
  message?: string;
}

export interface PromoteResponse {
  success: boolean;
  promotedAt: number;
  changes: DiffResponse;
}

// ============================================================================
// Sandbox Operations
// ============================================================================

export interface CreateSandboxRequest {
  siteKey: string;
  /** Container to fork from (defaults to 'draft') */
  sourceContainer?: string;
  /** Sandbox name suffix */
  name?: string;
}

export interface CreateSandboxResponse {
  container: Container;
  config: SDKConfig;
}

export interface DeleteSandboxRequest {
  siteKey: string;
  sandboxId: string;
}
