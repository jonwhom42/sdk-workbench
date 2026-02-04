/**
 * Core SDK types representing the Unified WebSDK structure
 */

import type { SDKConfig } from "./config.types";
import type { Story, StoryStep } from "./story.types";

// ============================================================================
// SDK Module Configuration
// ============================================================================

/** Configuration for individual SDK modules */
export interface SDKModuleConfig {
  enabled: boolean;
  version?: string;
  options?: Record<string, unknown>;
}

/** All available SDK modules */
export interface SDKModules {
  sdk: SDKModuleConfig;
  loader: SDKModuleConfig;
  config: SDKModuleConfig;
  events: SDKModuleConfig;
  storage: SDKModuleConfig;
  logger: SDKModuleConfig;
  qa: SDKModuleConfig;
  rulesEngine: SDKModuleConfig;
  visitor: SDKModuleConfig;
  pageManager: SDKModuleConfig;
  surveyEngine: SDKModuleConfig;
  recordingEngine: SDKModuleConfig;
  /** Mobile SDK integration */
  msdk?: SDKModuleConfig;
}

// ============================================================================
// Global SDK Object
// ============================================================================

/** Global SDK object available on window */
export interface UnifiedSDK {
  version: string;
  siteKey: string;
  container: string;

  // Core methods
  getData(): SDKData;
  subscribe(
    event: string | "*",
    callback: (event: SDKEvent) => void,
  ): () => void;
  run(callback: () => void): void;
  use(plugin: SDKPlugin): void;
  showConsole(): void;

  // Module access
  modules: {
    qa: QAModule;
    config: ConfigModule;
    rulesEngine: RulesEngineModule;
    surveyEngine: SurveyEngineModule;
    recordingEngine: RecordingEngineModule;
    visitor: VisitorModule;
    storage: StorageModule;
    events: EventsModule;
    [key: string]: unknown;
  };
}

// ============================================================================
// SDK Modules
// ============================================================================

/** QA Module - Critical for testing */
export interface QAModule {
  disableCache(): void;
  overrideContainer(container: string): void;
  testConfig(config: SDKConfig): void;
  testStory(story: Story): void;
  resetState(): void;
  getDebugData(): DebugData;
}

/** Config Module */
export interface ConfigModule {
  getData(): SDKConfig;
  getContainer(): string;
  getSiteKey(): string;
}

/** Rules Engine Module */
export interface RulesEngineModule {
  getActiveStories(): StoryState[];
  getStoryState(storyName: string): StoryState | null;
  evaluateCondition(condition: StoryStep): boolean;
}

/** Survey Engine Module */
export interface SurveyEngineModule {
  showSurvey(surveyId: string, mode: SurveyMode): void;
  hideSurvey(): void;
  getSurveyState(): SurveyState | null;
}

/** Recording Engine Module */
export interface RecordingEngineModule {
  startRecording(options?: RecordingOptions): void;
  stopRecording(): void;
  isRecording(): boolean;
}

/** Visitor Module */
export interface VisitorModule {
  getProperties(): Record<string, unknown>;
  setProperty(name: string, value: unknown): void;
  getPageViews(): number;
  getSessionId(): string;
}

/** Storage Module */
export interface StorageModule {
  getCookie(name: string): string | null;
  setCookie(name: string, value: string, options?: CookieOptions): void;
  deleteCookie(name: string): void;
  getAllCookies(): Record<string, string>;
}

/** Events Module */
export interface EventsModule {
  emit(event: string, data?: unknown): void;
  on(event: string, callback: (data: unknown) => void): () => void;
}

// ============================================================================
// SDK Data Structure
// ============================================================================

/** Current SDK state data */
export interface SDKData {
  siteKey: string;
  container: string;
  sdkVersion: string;
  url: string;
  referrer: string;
  pagename: string;
  device: DeviceInfo;
  browser: BrowserInfo;
  visitor: VisitorInfo;
  properties: Record<string, unknown>;
}

/** Device information */
export interface DeviceInfo {
  type: "desktop" | "tablet" | "mobile";
  os: string;
  osVersion: string;
}

/** Browser information */
export interface BrowserInfo {
  name: string;
  version: string;
  language: string;
}

/** Visitor information */
export interface VisitorInfo {
  id: string;
  sessionId: string;
  pageViews: number;
  sessionPageViews: number;
  firstVisit: number;
  lastVisit: number;
  isNewVisitor: boolean;
}

// ============================================================================
// SDK Events
// ============================================================================

/** SDK event object */
export interface SDKEvent {
  type: string;
  timestamp: number;
  data?: unknown;
}

/** All SDK event types */
export type SDKEventType =
  | "sdk:ready"
  | "sdk:error"
  | "config:loaded"
  | "config:error"
  | "story:started"
  | "story:completed"
  | "story:blocked"
  | "condition:evaluated"
  | "action:executed"
  | "survey:shown"
  | "survey:submitted"
  | "survey:closed"
  | "recording:started"
  | "recording:stopped"
  | "property:set"
  | "page:view";

// ============================================================================
// Plugin Interface
// ============================================================================

/** SDK plugin interface */
export interface SDKPlugin {
  name: string;
  version: string;
  init(sdk: UnifiedSDK): void;
}

// ============================================================================
// Debug Data
// ============================================================================

/** Debug data from QA module */
export interface DebugData {
  config: SDKConfig;
  state: SDKData;
  stories: StoryState[];
  events: SDKEvent[];
  cookies: Record<string, string>;
  errors: Error[];
}

// ============================================================================
// Story State (Runtime)
// ============================================================================

/** Runtime state of a story */
export interface StoryState {
  story: Story;
  status: "pending" | "running" | "completed" | "blocked";
  currentStepIndex: number;
  stepResults: StepResult[];
  startedAt?: number;
  completedAt?: number;
  blockedAt?: number;
  blockedReason?: string;
}

/** Result of evaluating a single step */
export interface StepResult {
  step: StoryStep;
  index: number;
  passed: boolean;
  actualValue?: unknown;
  expectedValue?: unknown;
  evaluatedAt: number;
  error?: string;
  explanation?: string;
}

// ============================================================================
// Additional Types
// ============================================================================

/** Cookie configuration options */
export interface CookieOptions {
  /** Expiration in days (max 7) */
  expires?: number;
  path?: string;
  domain?: string;
  secure?: boolean;
  sameSite?: "strict" | "lax" | "none";
}

/** Recording configuration options */
export interface RecordingOptions {
  maskInputs?: boolean;
  maskSelectors?: string[];
  excludeSelectors?: string[];
}

/** Survey display mode */
export type SurveyMode = "modal" | "embedded" | "invite" | "badge";

/** Current survey state */
export interface SurveyState {
  surveyId: string;
  mode: SurveyMode;
  status: "showing" | "submitted" | "closed" | "error";
  startedAt: number;
}
