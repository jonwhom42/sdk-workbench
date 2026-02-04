# SDK Workbench - Complete Claude Code Development Prompts

> **Purpose**: This document contains all the prompts needed to build the SDK Workbench project using Claude Code in VS Code. Each section is a self-contained prompt that can be copied and executed sequentially.

---

## Table of Contents

1. [Project Initialization](#phase-0-project-initialization)
2. [Phase 1: Core Foundation](#phase-1-core-foundation)
3. [Phase 2: Web Application Shell](#phase-2-web-application-shell)
4. [Phase 3: Configuration Management](#phase-3-configuration-management)
5. [Phase 4: Story Debugging Tools](#phase-4-story-debugging-tools)
6. [Phase 5: Survey Testing Sandbox](#phase-5-survey-testing-sandbox)
7. [Phase 6: AI Assistant Integration](#phase-6-ai-assistant-integration)
8. [Phase 7: Browser Extension](#phase-7-browser-extension)
9. [Phase 8: Advanced Features](#phase-8-advanced-features)
10. [Testing & Documentation](#phase-9-testing--documentation)

---

# Phase 0: Project Initialization

## Prompt 0.1: Create Project Structure

```
Create a new monorepo project called "sdk-workbench" with the following structure:

## Project Overview
SDK Workbench is a testing, debugging, and configuration tool for the Verint Unified WebSDK. It allows users to:
- Inspect and debug SDK configurations
- Test stories (condition/action sequences) in real-time
- Create personal sandbox configurations
- Get AI-powered assistance for SDK usage
- Preview surveys before deployment

## Monorepo Structure
Use pnpm workspaces with the following packages:

```
sdk-workbench/
├── package.json                 # Root package.json with workspaces
├── pnpm-workspace.yaml
├── turbo.json                   # Turborepo config for build orchestration
├── .gitignore
├── .env.example
├── README.md
│
├── packages/
│   ├── types/                   # Shared TypeScript types
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── src/
│   │       ├── index.ts
│   │       ├── sdk.types.ts     # SDK-specific types
│   │       ├── config.types.ts  # Configuration types
│   │       ├── story.types.ts   # Story/Rules Engine types
│   │       ├── api.types.ts     # API request/response types
│   │       └── ui.types.ts      # UI component types
│   │
│   ├── sdk-bridge/              # SDK interaction layer
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── src/
│   │       ├── index.ts
│   │       ├── bridge.ts        # Main SDK bridge class
│   │       ├── interceptor.ts   # Fetch/config interceptor
│   │       ├── evaluator.ts     # Condition evaluator
│   │       └── events.ts        # Event subscription system
│   │
│   ├── mock-api/                # Local mock API with IndexedDB
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── src/
│   │       ├── index.ts
│   │       ├── database.ts      # IndexedDB setup
│   │       ├── api.ts           # Mock API endpoints
│   │       ├── seed-data.ts     # Demo data
│   │       └── storage.ts       # localStorage helpers
│   │
│   ├── ai-assistant/            # AI/RAG functionality
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── src/
│   │       ├── index.ts
│   │       ├── assistant.ts     # Main assistant class
│   │       ├── context.ts       # Context builder for RAG
│   │       ├── prompts.ts       # System prompts
│   │       └── tools.ts         # Function calling tools
│   │
│   └── ui-components/           # Shared React components
│       ├── package.json
│       ├── tsconfig.json
│       └── src/
│           ├── index.ts
│           ├── components/
│           └── hooks/
│
├── apps/
│   ├── web/                     # Main Next.js web application
│   │   ├── package.json
│   │   ├── next.config.js
│   │   ├── tailwind.config.js
│   │   ├── tsconfig.json
│   │   └── src/
│   │       ├── app/             # Next.js App Router
│   │       ├── components/
│   │       ├── hooks/
│   │       ├── store/           # Zustand stores
│   │       └── lib/
│   │
│   └── extension/               # Chrome extension
│       ├── package.json
│       ├── manifest.json
│       ├── vite.config.ts
│       └── src/
│           ├── background/
│           ├── content/
│           ├── popup/
│           └── panel/
│
├── docs/                        # SDK documentation for RAG
│   ├── sdk-api.md
│   ├── rules-engine.md
│   ├── conditions.md
│   ├── survey-engine.md
│   └── best-practices.md
│
└── scripts/                     # Build/dev scripts
    ├── setup.sh
    └── seed-db.ts
```

## Technical Stack
- **Build**: Turborepo + pnpm workspaces
- **Web App**: Next.js 14 (App Router), React 18, TypeScript 5
- **Styling**: Tailwind CSS + shadcn/ui components
- **State**: Zustand with persist middleware
- **Storage**: IndexedDB (via idb library) + localStorage
- **Extension**: Vite + Chrome Extension Manifest V3
- **AI**: Anthropic Claude API (claude-sonnet-4-20250514)
- **Visualization**: React Flow (for story flowcharts), Monaco Editor

## Initial Setup Tasks
1. Initialize the monorepo with pnpm
2. Set up Turborepo for build orchestration
3. Create all package.json files with proper dependencies
4. Set up TypeScript configs with project references
5. Create .env.example with required variables
6. Add basic README with setup instructions

## Dependencies by Package

### Root
- turbo, pnpm (dev)

### packages/types
- typescript (dev)

### packages/sdk-bridge
- @anthropic-ai/sdk (peer, optional)
- @workbench/types (workspace)

### packages/mock-api
- idb (IndexedDB wrapper)
- @workbench/types (workspace)

### packages/ai-assistant
- @anthropic-ai/sdk
- @workbench/types (workspace)

### packages/ui-components
- react, react-dom
- @radix-ui/* (via shadcn)
- class-variance-authority
- clsx, tailwind-merge
- lucide-react
- @workbench/types (workspace)

### apps/web
- next
- react, react-dom
- zustand
- @tanstack/react-query
- react-flow-renderer
- @monaco-editor/react
- framer-motion
- All @workbench/* packages

### apps/extension
- vite
- @anthropic-ai/sdk
- @workbench/sdk-bridge
- @workbench/types

Create all the scaffolding files with proper configurations. Use modern best practices and ensure all TypeScript paths are properly configured for the monorepo.
```

---

# Phase 1: Core Foundation

## Prompt 1.1: Define TypeScript Types

```
In the `packages/types` package, create comprehensive TypeScript type definitions for the entire SDK Workbench project.

## Context
The Verint Unified WebSDK is a condition-action engine that runs "Stories" on customer websites. Key concepts:
- **Site/SiteKey**: A customer's project configuration
- **Container**: Configuration environment (live, draft, sandbox-*)
- **Story**: A sequence of condition and action steps
- **Properties (CPPs)**: Custom metadata collected from the page
- **Modules**: SDK components (rulesEngine, surveyEngine, recordingEngine, etc.)

## Files to Create

### src/sdk.types.ts
```typescript
/**
 * Core SDK types representing the Unified WebSDK structure
 */

// SDK Module Configuration
export interface SDKModuleConfig {
  enabled: boolean;
  version?: string;
  options?: Record<string, unknown>;
}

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
  msdk?: SDKModuleConfig; // Mobile SDK integration
}

// Global SDK object available on window
export interface UnifiedSDK {
  version: string;
  siteKey: string;
  container: string;
  
  // Core methods
  getData(): SDKData;
  subscribe(event: string | '*', callback: (event: SDKEvent) => void): () => void;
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

// QA Module - Critical for testing
export interface QAModule {
  disableCache(): void;
  overrideContainer(container: string): void;
  testConfig(config: SDKConfig): void;
  testStory(story: Story): void;
  resetState(): void;
  getDebugData(): DebugData;
}

// Other module interfaces...
export interface ConfigModule {
  getData(): SDKConfig;
  getContainer(): string;
  getSiteKey(): string;
}

export interface RulesEngineModule {
  getActiveStories(): StoryState[];
  getStoryState(storyName: string): StoryState | null;
  evaluateCondition(condition: StoryStep): boolean;
}

export interface SurveyEngineModule {
  showSurvey(surveyId: string, mode: SurveyMode): void;
  hideSurvey(): void;
  getSurveyState(): SurveyState | null;
}

export interface RecordingEngineModule {
  startRecording(options?: RecordingOptions): void;
  stopRecording(): void;
  isRecording(): boolean;
}

export interface VisitorModule {
  getProperties(): Record<string, unknown>;
  setProperty(name: string, value: unknown): void;
  getPageViews(): number;
  getSessionId(): string;
}

export interface StorageModule {
  getCookie(name: string): string | null;
  setCookie(name: string, value: string, options?: CookieOptions): void;
  deleteCookie(name: string): void;
  getAllCookies(): Record<string, string>;
}

export interface EventsModule {
  emit(event: string, data?: unknown): void;
  on(event: string, callback: (data: unknown) => void): () => void;
}

// SDK Data structure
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

export interface DeviceInfo {
  type: 'desktop' | 'tablet' | 'mobile';
  os: string;
  osVersion: string;
}

export interface BrowserInfo {
  name: string;
  version: string;
  language: string;
}

export interface VisitorInfo {
  id: string;
  sessionId: string;
  pageViews: number;
  sessionPageViews: number;
  firstVisit: number;
  lastVisit: number;
  isNewVisitor: boolean;
}

// SDK Events
export interface SDKEvent {
  type: string;
  timestamp: number;
  data?: unknown;
}

export type SDKEventType = 
  | 'sdk:ready'
  | 'sdk:error'
  | 'config:loaded'
  | 'config:error'
  | 'story:started'
  | 'story:completed'
  | 'story:blocked'
  | 'condition:evaluated'
  | 'action:executed'
  | 'survey:shown'
  | 'survey:submitted'
  | 'survey:closed'
  | 'recording:started'
  | 'recording:stopped'
  | 'property:set'
  | 'page:view';

// Plugin interface
export interface SDKPlugin {
  name: string;
  version: string;
  init(sdk: UnifiedSDK): void;
}

// Debug data from QA module
export interface DebugData {
  config: SDKConfig;
  state: SDKData;
  stories: StoryState[];
  events: SDKEvent[];
  cookies: Record<string, string>;
  errors: Error[];
}

// Additional types
export interface CookieOptions {
  expires?: number; // days (max 7)
  path?: string;
  domain?: string;
  secure?: boolean;
  sameSite?: 'strict' | 'lax' | 'none';
}

export interface RecordingOptions {
  maskInputs?: boolean;
  maskSelectors?: string[];
  excludeSelectors?: string[];
}

export type SurveyMode = 'modal' | 'embedded' | 'invite' | 'badge';

export interface SurveyState {
  surveyId: string;
  mode: SurveyMode;
  status: 'showing' | 'submitted' | 'closed' | 'error';
  startedAt: number;
}
```

### src/config.types.ts
```typescript
/**
 * SDK Configuration types
 */

export interface SDKConfig {
  siteKey: string;
  container: string;
  version: string;
  region: 'US' | 'EMEA';
  
  modules: Partial<SDKModules>;
  stories: Story[];
  properties: PropertyDefinition[];
  pagenames: PagenameDefinition[];
  
  customCode?: string;
  customCSS?: string;
  
  integrations?: IntegrationConfig[];
  
  // Sandbox metadata (when in sandbox mode)
  _sandboxMeta?: {
    forkedFrom: string;
    forkedAt: number;
    owner: string;
    expiresAt?: number;
  };
}

export interface PropertyDefinition {
  id: string;
  name: string;
  type: 'static' | 'dataLayer' | 'javascript' | 'cookie' | 'url' | 'meta';
  
  // For dataLayer type
  path?: string;
  
  // For javascript type
  expression?: string;
  
  // For cookie type
  cookieName?: string;
  
  // For url type
  urlParam?: string;
  
  // For meta type
  metaName?: string;
  
  defaultValue?: unknown;
  transform?: 'lowercase' | 'uppercase' | 'trim' | 'number' | 'boolean';
  
  // Metadata
  description?: string;
  createdAt?: number;
  updatedAt?: number;
}

export interface PagenameDefinition {
  id: string;
  name: string;
  pattern: string;
  type: 'exact' | 'contains' | 'startsWith' | 'endsWith' | 'regexp';
  priority?: number;
  
  // Metadata
  description?: string;
  createdAt?: number;
  updatedAt?: number;
}

export interface IntegrationConfig {
  type: 'googleAnalytics' | 'adobeAnalytics' | 'segment' | 'custom';
  enabled: boolean;
  config: Record<string, unknown>;
}
```

### src/story.types.ts
```typescript
/**
 * Story (Rules Engine) types
 */

export interface Story {
  id: string;
  name: string;
  enabled: boolean;
  steps: StoryStep[];
  repeatAfter: RepeatConfig;
  
  // Metadata
  description?: string;
  tags?: string[];
  createdAt?: number;
  updatedAt?: number;
  createdBy?: string;
  
  // Sandbox marker
  _sandbox?: boolean;
}

export type StoryStep = ConditionStep | ActionStep | UtilityStep;

// ============================================================================
// CONDITION STEPS
// ============================================================================

export type ConditionStep = 
  | CheckUrlStep
  | CheckSelectorStep
  | CheckDeviceStep
  | CheckBrowserStep
  | CheckPageViewsStep
  | CheckPageTimeStep
  | CheckPropertyStep
  | CheckCookieStep
  | SamplingRateStep
  | SurveyShownStep
  | CheckDateStep
  | CheckTimeStep;

export interface CheckUrlStep {
  type: 'checkUrl';
  comparator: StringComparator;
  value: string;
}

export interface CheckSelectorStep {
  type: 'checkSelector';
  comparator: 'exist' | 'notExist' | 'visible' | 'inViewport';
  value: string; // CSS selector
}

export interface CheckDeviceStep {
  type: 'checkDevice';
  comparator: 'is' | 'isNot' | 'in' | 'notIn';
  value: DeviceType | DeviceType[];
}

export type DeviceType = 'desktop' | 'tablet' | 'mobile';

export interface CheckBrowserStep {
  type: 'checkBrowser';
  comparator: 'is' | 'isNot' | 'in' | 'notIn';
  value: string | string[]; // Browser name(s)
}

export interface CheckPageViewsStep {
  type: 'checkPageViews';
  comparator: NumericComparator;
  value: number;
  scope?: 'total' | 'session';
}

export interface CheckPageTimeStep {
  type: 'checkPageTime';
  comparator: NumericComparator;
  value: number; // milliseconds
}

export interface CheckPropertyStep {
  type: 'checkProperty';
  property: string;
  comparator: AnyComparator;
  value: unknown;
}

export interface CheckCookieStep {
  type: 'checkCookie';
  cookie: string;
  comparator: StringComparator | 'exist' | 'notExist';
  value?: string;
}

export interface SamplingRateStep {
  type: 'samplingRate';
  value: number; // 0-100 percentage
}

export interface SurveyShownStep {
  type: 'surveyShown';
  comparator: 'is' | 'isNot';
  value: boolean;
  surveyId?: string; // Specific survey or any
}

export interface CheckDateStep {
  type: 'checkDate';
  comparator: 'before' | 'after' | 'between';
  value: string | [string, string]; // ISO date string(s)
}

export interface CheckTimeStep {
  type: 'checkTime';
  comparator: 'between';
  value: [string, string]; // HH:MM format
  timezone?: string;
}

// ============================================================================
// ACTION STEPS
// ============================================================================

export type ActionStep =
  | ShowModalSurveyStep
  | ShowInviteStep
  | EmbedSurveyStep
  | ShowBadgeStep
  | StartRecordingStep
  | SetCookieStep
  | SetPropertyStep
  | TriggerEventStep
  | ExecuteCodeStep;

export interface ShowModalSurveyStep {
  type: 'showModalSurvey';
  surveyId: string;
  options?: SurveyOptions;
}

export interface ShowInviteStep {
  type: 'showInvite';
  surveyId: string;
  inviteConfig?: InviteConfig;
}

export interface EmbedSurveyStep {
  type: 'embedSurvey';
  surveyId: string;
  selector: string;
  options?: EmbedOptions;
}

export interface ShowBadgeStep {
  type: 'showBadge';
  surveyId: string;
  badgeConfig?: BadgeConfig;
}

export interface StartRecordingStep {
  type: 'startSessionRecording';
  options?: RecordingOptions;
}

export interface SetCookieStep {
  type: 'setCookie';
  name: string;
  value: string;
  options?: CookieOptions;
}

export interface SetPropertyStep {
  type: 'setProperty';
  name: string;
  value: unknown;
}

export interface TriggerEventStep {
  type: 'triggerEvent';
  event: string;
  data?: unknown;
}

export interface ExecuteCodeStep {
  type: 'executeCode';
  code: string;
}

// ============================================================================
// UTILITY STEPS
// ============================================================================

export type UtilityStep =
  | WaitStep
  | DemandStep
  | AnyStep
  | AllStep
  | NotStep;

export interface WaitStep {
  type: 'wait';
  value: number; // milliseconds
}

export interface DemandStep {
  type: 'demand';
  event: string; // e.g., 'exitIntent', 'scroll:50', 'click:.button'
  timeout?: number;
}

export interface AnyStep {
  type: 'any';
  steps: StoryStep[];
}

export interface AllStep {
  type: 'all';
  steps: StoryStep[];
}

export interface NotStep {
  type: 'not';
  step: StoryStep;
}

// ============================================================================
// COMPARATORS
// ============================================================================

export type StringComparator = 
  | 'is' 
  | 'isNot' 
  | 'contains' 
  | 'containsNot'
  | 'startsWith'
  | 'endsWith'
  | 'regexp';

export type NumericComparator = 
  | 'is'
  | 'isNot'
  | 'greater'
  | 'less'
  | 'greaterOrEqual'
  | 'lessOrEqual'
  | 'between';

export type AnyComparator = StringComparator | NumericComparator | 'exist' | 'notExist' | 'in' | 'notIn';

// ============================================================================
// REPEAT CONFIGURATION
// ============================================================================

export type RepeatConfig = 
  | 'never'
  | 'always'
  | 'session'
  | { type: 'days'; value: number }
  | { type: 'pageViews'; value: number }
  | { type: 'sessions'; value: number };

// ============================================================================
// SURVEY/RECORDING OPTIONS
// ============================================================================

export interface SurveyOptions {
  position?: 'center' | 'top' | 'bottom' | 'left' | 'right';
  animation?: 'fade' | 'slide' | 'none';
  closeOnOverlay?: boolean;
  customCSS?: string;
}

export interface InviteConfig {
  title?: string;
  message?: string;
  acceptText?: string;
  declineText?: string;
  position?: 'center' | 'bottom-right' | 'bottom-left';
  delay?: number;
}

export interface EmbedOptions {
  width?: string;
  height?: string;
  scrolling?: boolean;
}

export interface BadgeConfig {
  text?: string;
  position?: 'bottom-right' | 'bottom-left' | 'right' | 'left';
  icon?: string;
  pulseAnimation?: boolean;
}

// ============================================================================
// STORY STATE (Runtime)
// ============================================================================

export interface StoryState {
  story: Story;
  status: 'pending' | 'running' | 'completed' | 'blocked';
  currentStepIndex: number;
  stepResults: StepResult[];
  startedAt?: number;
  completedAt?: number;
  blockedAt?: number;
  blockedReason?: string;
}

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
```

### src/api.types.ts
```typescript
/**
 * API types for Configurator and Mock API
 */

// Site types
export interface Site {
  siteKey: string;
  siteName: string;
  workgroup: string;
  workgroupId: string;
  containers: string[];
  region: 'US' | 'EMEA';
  createdAt: number;
  updatedAt?: number;
  sdkVersion?: string;
  status: 'active' | 'inactive';
}

// Container types
export interface Container {
  name: string;
  siteKey: string;
  type: 'live' | 'draft' | 'sandbox';
  owner?: string; // For sandbox containers
  createdAt: number;
  updatedAt: number;
  promotedFrom?: string;
  promotedAt?: number;
}

// User types
export interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'editor' | 'viewer';
  workgroups: string[];
  permissions: Permission[];
  createdAt: number;
  lastLogin?: number;
}

export interface Permission {
  siteKey: string;
  level: 'read' | 'write' | 'admin';
}

// API Request/Response types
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

export interface ApiError {
  code: string;
  message: string;
  details?: unknown;
}

// List Sites
export interface ListSitesRequest {
  workgroup?: string;
  limit?: number;
  offset?: number;
}

export interface ListSitesResponse {
  sites: Site[];
  total: number;
}

// Get Config
export interface GetConfigRequest {
  siteKey: string;
  container: string;
}

export type GetConfigResponse = SDKConfig;

// Update Config
export interface UpdateConfigRequest {
  siteKey: string;
  container: string;
  config: Partial<SDKConfig>;
  message?: string; // Change description
}

export interface UpdateConfigResponse {
  config: SDKConfig;
  version: number;
}

// Story CRUD
export interface CreateStoryRequest {
  siteKey: string;
  container: string;
  story: Omit<Story, 'id' | 'createdAt'>;
}

export interface UpdateStoryRequest {
  siteKey: string;
  container: string;
  storyId: string;
  updates: Partial<Story>;
}

// Diff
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
    modified: Array<{ source: PropertyDefinition; target: PropertyDefinition }>;
  };
  pagenames: {
    added: PagenameDefinition[];
    removed: PagenameDefinition[];
    modified: Array<{ source: PagenameDefinition; target: PagenameDefinition }>;
  };
  customCode: { changed: boolean; diff?: string };
  customCSS: { changed: boolean; diff?: string };
}

// Validation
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

// Promotion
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
```

### src/ui.types.ts
```typescript
/**
 * UI-specific types
 */

// Workbench State
export interface WorkbenchState {
  // Current context
  currentSite: Site | null;
  currentContainer: string;
  currentConfig: SDKConfig | null;
  
  // SDK connection
  sdkConnected: boolean;
  sdkData: SDKData | null;
  
  // UI state
  activeTab: WorkbenchTab;
  sidebarOpen: boolean;
  aiPanelOpen: boolean;
  
  // Selections
  selectedStory: Story | null;
  selectedProperty: PropertyDefinition | null;
  
  // Editing
  unsavedChanges: boolean;
  editHistory: EditHistoryEntry[];
}

export type WorkbenchTab = 
  | 'overview'
  | 'stories'
  | 'properties'
  | 'pagenames'
  | 'surveys'
  | 'recordings'
  | 'events'
  | 'debug';

export interface EditHistoryEntry {
  id: string;
  type: 'create' | 'update' | 'delete';
  target: 'story' | 'property' | 'pagename' | 'config';
  timestamp: number;
  before?: unknown;
  after?: unknown;
  description: string;
}

// Story Debugger
export interface StoryDebugSession {
  story: Story;
  evaluations: StepEvaluation[];
  startedAt: number;
  status: 'running' | 'completed' | 'failed';
  currentStepIndex: number;
}

export interface StepEvaluation {
  step: StoryStep;
  index: number;
  status: 'pending' | 'evaluating' | 'passed' | 'failed' | 'skipped';
  result?: StepResult;
  duration?: number;
}

// Survey Preview
export interface SurveyPreviewConfig {
  surveyId: string;
  mode: SurveyMode;
  customCSS?: string;
  mockResponses?: Record<string, unknown>;
}

// Event Stream
export interface EventStreamEntry {
  id: string;
  event: SDKEvent;
  receivedAt: number;
  highlighted?: boolean;
  filtered?: boolean;
}

// AI Assistant
export interface AIChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  
  // For assistant messages
  thinking?: string;
  toolCalls?: AIToolCall[];
  
  // Attachments
  attachments?: AIAttachment[];
}

export interface AIToolCall {
  tool: string;
  input: unknown;
  output?: unknown;
  status: 'pending' | 'running' | 'completed' | 'error';
}

export interface AIAttachment {
  type: 'config' | 'story' | 'error' | 'code';
  content: unknown;
  title?: string;
}

// Flow Visualization (React Flow)
export interface StoryFlowNode {
  id: string;
  type: 'condition' | 'action' | 'utility' | 'start' | 'end';
  data: {
    step?: StoryStep;
    label: string;
    status?: 'pending' | 'passed' | 'failed' | 'running';
  };
  position: { x: number; y: number };
}

export interface StoryFlowEdge {
  id: string;
  source: string;
  target: string;
  label?: string;
  type?: 'success' | 'failure' | 'default';
}

// Toast/Notification
export interface Notification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message?: string;
  duration?: number;
  action?: {
    label: string;
    onClick: () => void;
  };
}

// Settings
export interface WorkbenchSettings {
  theme: 'light' | 'dark' | 'system';
  defaultContainer: 'live' | 'draft';
  autoRefresh: boolean;
  refreshInterval: number;
  showDebugPanel: boolean;
  aiAssistantEnabled: boolean;
  eventStreamMaxEntries: number;
  codeEditorTheme: string;
}
```

### src/index.ts
```typescript
/**
 * Main exports
 */

// SDK types
export * from './sdk.types';

// Config types  
export * from './config.types';

// Story types
export * from './story.types';

// API types
export * from './api.types';

// UI types
export * from './ui.types';
```

Ensure all types are properly documented with JSDoc comments and exported correctly. The types should be strict but practical for real-world usage.
```

## Prompt 1.2: Build SDK Bridge Package

```
Create the `packages/sdk-bridge` package that handles all interactions with the Unified WebSDK.

## Purpose
The SDK Bridge is the critical layer between our Workbench UI and the live SDK on the page. It provides:
1. SDK detection and initialization
2. Event subscription and forwarding
3. Config injection via QA module
4. Condition evaluation engine
5. State inspection utilities

## Files to Create

### src/bridge.ts
The main SDKBridge class that:
- Detects if SDK is present on the page
- Provides unified API regardless of SDK presence
- Manages connection state
- Handles mode switching (LIVE/MOCK/HYBRID)

Key features:
- `init(config)` - Initialize bridge with options
- `isConnected()` - Check if SDK is available
- `getSDK()` - Get reference to window.unifiedSDK
- `getData()` - Get current SDK data (or mock data)
- `subscribe(event, callback)` - Subscribe to SDK events
- `switchContainer(container)` - Switch container via QA module
- `injectConfig(config)` - Inject config via testConfig()
- `testStory(story)` - Test a story via testStory()
- `evaluateStory(story)` - Evaluate story against current state
- `getDebugData()` - Get comprehensive debug info

### src/interceptor.ts
Network interceptor for advanced config manipulation:
- Intercept fetch requests to CDN
- Modify config responses
- Cache management
- Request/response logging

### src/evaluator.ts
Condition evaluation engine:
- `evaluateStep(step, context)` - Evaluate single step
- `evaluateStory(story, context)` - Evaluate full story
- `evaluateComparator(actual, comparator, expected)` - Compare values
- Support for all condition types (checkUrl, checkSelector, etc.)
- DOM inspection utilities
- Property resolution

### src/events.ts
Event management system:
- EventEmitter implementation
- SDK event forwarding
- Custom event types for workbench
- Event history/replay

### src/index.ts
Main exports and singleton instance

## Implementation Requirements

1. **SDK Detection**
   - Poll for window.unifiedSDK with timeout
   - Handle SDK loading after bridge init
   - Support SDK version detection

2. **Condition Evaluation**
   - Must work without live SDK (mock mode)
   - Must be deterministic (except sampling)
   - Detailed explanations for failures
   - Support nested conditions (any, all, not)

3. **Config Injection**
   - Prefer QA module methods when available
   - Fall back to fetch interception
   - Preserve original config for reset

4. **Event System**
   - Forward all SDK events
   - Add workbench-specific events
   - Support wildcards and filters
   - Maintain event history

5. **Error Handling**
   - Graceful degradation when SDK not present
   - Detailed error messages
   - Recovery mechanisms

Use the types from @workbench/types package. Include comprehensive JSDoc comments and handle edge cases carefully.
```

## Prompt 1.3: Build Mock API Package

```
Create the `packages/mock-api` package that provides a complete local API simulation using IndexedDB.

## Purpose
The Mock API allows full functionality without real Configurator API access by:
1. Persisting configs in IndexedDB
2. Providing CRUD operations
3. Seeding realistic demo data
4. Simulating API responses

## Files to Create

### src/database.ts
IndexedDB setup and management:

```typescript
import { openDB, IDBPDatabase, DBSchema } from 'idb';

interface WorkbenchDB extends DBSchema {
  sites: {
    key: string; // siteKey
    value: Site;
    indexes: { 'by-workgroup': string };
  };
  configs: {
    key: [string, string]; // [siteKey, container]
    value: {
      siteKey: string;
      container: string;
      config: SDKConfig;
      updatedAt: number;
    };
    indexes: { 'by-site': string };
  };
  sandboxes: {
    key: [string, string]; // [siteKey, sandboxId]
    value: {
      siteKey: string;
      sandboxId: string;
      config: SDKConfig;
      createdAt: number;
      updatedAt: number;
      forkedFrom: string;
      owner: string;
    };
    indexes: { 'by-site': string; 'by-owner': string };
  };
  history: {
    key: number; // auto-increment
    value: {
      siteKey: string;
      container: string;
      action: string;
      timestamp: number;
      before?: unknown;
      after?: unknown;
    };
    indexes: { 'by-site-container': [string, string] };
  };
}

// Functions:
// - initDatabase() - Initialize/upgrade database
// - getDatabase() - Get database instance
// - clearDatabase() - Clear all data
// - exportDatabase() - Export to JSON
// - importDatabase(data) - Import from JSON
```

### src/api.ts
Mock API implementation matching future real API:

```typescript
class MockConfiguratorAPI {
  // Sites
  async listSites(request?: ListSitesRequest): Promise<ApiResponse<ListSitesResponse>>;
  async getSite(siteKey: string): Promise<ApiResponse<Site>>;
  async createSite(site: Omit<Site, 'createdAt'>): Promise<ApiResponse<Site>>;
  
  // Containers
  async listContainers(siteKey: string): Promise<ApiResponse<Container[]>>;
  async createContainer(siteKey: string, name: string, copyFrom?: string): Promise<ApiResponse<Container>>;
  async deleteContainer(siteKey: string, name: string): Promise<ApiResponse<void>>;
  
  // Configs
  async getConfig(siteKey: string, container: string): Promise<ApiResponse<SDKConfig>>;
  async updateConfig(siteKey: string, container: string, config: Partial<SDKConfig>): Promise<ApiResponse<SDKConfig>>;
  
  // Stories
  async listStories(siteKey: string, container: string): Promise<ApiResponse<Story[]>>;
  async getStory(siteKey: string, container: string, storyId: string): Promise<ApiResponse<Story>>;
  async createStory(siteKey: string, container: string, story: Omit<Story, 'id'>): Promise<ApiResponse<Story>>;
  async updateStory(siteKey: string, container: string, storyId: string, updates: Partial<Story>): Promise<ApiResponse<Story>>;
  async deleteStory(siteKey: string, container: string, storyId: string): Promise<ApiResponse<void>>;
  
  // Properties
  async listProperties(siteKey: string, container: string): Promise<ApiResponse<PropertyDefinition[]>>;
  async createProperty(siteKey: string, container: string, property: Omit<PropertyDefinition, 'id'>): Promise<ApiResponse<PropertyDefinition>>;
  async updateProperty(siteKey: string, container: string, propertyId: string, updates: Partial<PropertyDefinition>): Promise<ApiResponse<PropertyDefinition>>;
  async deleteProperty(siteKey: string, container: string, propertyId: string): Promise<ApiResponse<void>>;
  
  // Sandboxes
  async createSandbox(siteKey: string, userId: string, forkFrom: string): Promise<ApiResponse<string>>;
  async deleteSandbox(siteKey: string, sandboxId: string): Promise<ApiResponse<void>>;
  async listSandboxes(siteKey: string, userId?: string): Promise<ApiResponse<Container[]>>;
  
  // Diff & Validation
  async diffContainers(siteKey: string, source: string, target: string): Promise<ApiResponse<DiffResponse>>;
  async validateConfig(config: SDKConfig): Promise<ApiResponse<ValidationResult>>;
  async validateStory(story: Story): Promise<ApiResponse<ValidationResult>>;
  
  // History
  async getHistory(siteKey: string, container: string, limit?: number): Promise<ApiResponse<EditHistoryEntry[]>>;
}
```

### src/seed-data.ts
Comprehensive demo data:

Create at least 3 demo sites with realistic configurations:

1. **demo-ecommerce** - E-commerce site
   - Stories: checkout survey, cart abandonment recording, exit intent popup
   - Properties: cartValue, userType, productCategory
   - Pagenames: Homepage, Product, Cart, Checkout, Confirmation

2. **demo-saas** - SaaS application
   - Stories: onboarding survey, feature feedback, NPS survey
   - Properties: planType, daysActive, featureUsage
   - Pagenames: Dashboard, Settings, Billing, Support

3. **demo-support** - Support portal
   - Stories: ticket satisfaction, knowledge base feedback, chat trigger
   - Properties: ticketId, category, isAuthenticated
   - Pagenames: Home, Search Results, Article, Submit Ticket

Each site should have:
- Realistic story configurations with various condition types
- Mix of enabled/disabled stories
- Different repeat configurations
- Various survey types

### src/storage.ts
localStorage utilities for quick access data:
- User preferences
- Recent sites
- Session state
- Auth mock

### src/index.ts
Exports and singleton instance

## Implementation Requirements

1. **Persistence**
   - All changes persist across sessions
   - Support export/import for backup
   - Automatic timestamps on all entities

2. **Validation**
   - Validate all inputs before storage
   - Return meaningful error messages
   - Prevent invalid state

3. **History**
   - Track all changes with before/after
   - Support undo operations
   - Configurable history limit

4. **Performance**
   - Efficient queries with indexes
   - Batch operations where possible
   - Lazy loading for large datasets

Use the types from @workbench/types. The API should match the structure we'll eventually use with the real Configurator API.
```

---

# Phase 2: Web Application Shell

## Prompt 2.1: Create Next.js Application Structure

```
Set up the `apps/web` Next.js application with the complete folder structure and configuration.

## Technical Stack
- Next.js 14 with App Router
- React 18
- TypeScript 5
- Tailwind CSS
- shadcn/ui components
- Zustand for state management
- React Query for async state

## Directory Structure

```
apps/web/
├── package.json
├── next.config.js
├── tailwind.config.js
├── tsconfig.json
├── postcss.config.js
├── components.json          # shadcn/ui config
│
├── public/
│   ├── favicon.ico
│   └── images/
│
├── src/
│   ├── app/
│   │   ├── layout.tsx       # Root layout with providers
│   │   ├── page.tsx         # Landing/site selection
│   │   ├── globals.css
│   │   │
│   │   ├── (workbench)/     # Workbench route group
│   │   │   ├── layout.tsx   # Workbench layout with sidebar
│   │   │   ├── [siteKey]/
│   │   │   │   ├── page.tsx           # Site overview
│   │   │   │   ├── stories/
│   │   │   │   │   ├── page.tsx       # Story list
│   │   │   │   │   └── [storyId]/
│   │   │   │   │       └── page.tsx   # Story editor/debugger
│   │   │   │   ├── properties/
│   │   │   │   │   └── page.tsx
│   │   │   │   ├── pagenames/
│   │   │   │   │   └── page.tsx
│   │   │   │   ├── surveys/
│   │   │   │   │   └── page.tsx
│   │   │   │   ├── events/
│   │   │   │   │   └── page.tsx
│   │   │   │   └── debug/
│   │   │   │       └── page.tsx
│   │   │   └── settings/
│   │   │       └── page.tsx
│   │   │
│   │   └── api/             # API routes (if needed)
│   │       └── ai/
│   │           └── chat/
│   │               └── route.ts
│   │
│   ├── components/
│   │   ├── ui/              # shadcn/ui components
│   │   │   ├── button.tsx
│   │   │   ├── card.tsx
│   │   │   ├── dialog.tsx
│   │   │   ├── dropdown-menu.tsx
│   │   │   ├── input.tsx
│   │   │   ├── select.tsx
│   │   │   ├── tabs.tsx
│   │   │   ├── toast.tsx
│   │   │   └── ...
│   │   │
│   │   ├── layout/
│   │   │   ├── Header.tsx
│   │   │   ├── Sidebar.tsx
│   │   │   ├── Footer.tsx
│   │   │   └── AIPanel.tsx
│   │   │
│   │   ├── workbench/
│   │   │   ├── SiteSelector.tsx
│   │   │   ├── ContainerSwitcher.tsx
│   │   │   ├── ConfigViewer.tsx
│   │   │   └── QuickActions.tsx
│   │   │
│   │   ├── stories/
│   │   │   ├── StoryList.tsx
│   │   │   ├── StoryCard.tsx
│   │   │   ├── StoryEditor.tsx
│   │   │   ├── StoryFlow.tsx        # React Flow visualization
│   │   │   ├── StepEditor.tsx
│   │   │   └── StoryDebugger.tsx
│   │   │
│   │   ├── properties/
│   │   │   ├── PropertyList.tsx
│   │   │   ├── PropertyEditor.tsx
│   │   │   └── PropertyTester.tsx
│   │   │
│   │   ├── surveys/
│   │   │   ├── SurveyPreview.tsx
│   │   │   ├── SurveySelector.tsx
│   │   │   └── SurveySandbox.tsx
│   │   │
│   │   ├── debug/
│   │   │   ├── EventStream.tsx
│   │   │   ├── StateInspector.tsx
│   │   │   ├── CookieViewer.tsx
│   │   │   └── ConsoleOutput.tsx
│   │   │
│   │   ├── ai/
│   │   │   ├── ChatPanel.tsx
│   │   │   ├── ChatMessage.tsx
│   │   │   ├── ChatInput.tsx
│   │   │   └── SuggestionChips.tsx
│   │   │
│   │   └── shared/
│   │       ├── CodeEditor.tsx       # Monaco wrapper
│   │       ├── JsonTree.tsx
│   │       ├── CopyButton.tsx
│   │       ├── StatusBadge.tsx
│   │       ├── LoadingSpinner.tsx
│   │       └── EmptyState.tsx
│   │
│   ├── hooks/
│   │   ├── useSDKBridge.ts
│   │   ├── useSite.ts
│   │   ├── useConfig.ts
│   │   ├── useStories.ts
│   │   ├── useAIChat.ts
│   │   ├── useEventStream.ts
│   │   └── useDebounce.ts
│   │
│   ├── store/
│   │   ├── index.ts
│   │   ├── workbenchStore.ts
│   │   ├── configStore.ts
│   │   ├── aiStore.ts
│   │   └── settingsStore.ts
│   │
│   ├── lib/
│   │   ├── utils.ts           # cn() and utilities
│   │   ├── api.ts             # API client wrapper
│   │   ├── sdk-bridge.ts      # Bridge singleton
│   │   └── constants.ts
│   │
│   └── types/
│       └── index.ts           # Re-export from @workbench/types
```

## Configuration Files

### next.config.js
- Configure for monorepo transpilation
- Add workspace package aliases
- Enable experimental features if needed

### tailwind.config.js
- Extend default theme with custom colors
- Add custom animations for UI
- Configure content paths for monorepo

### tsconfig.json
- Extend from root tsconfig
- Path aliases for clean imports
- Strict mode enabled

## Initial Setup Tasks

1. Create all configuration files
2. Set up shadcn/ui with these components:
   - button, card, dialog, dropdown-menu, input, label
   - select, tabs, toast, tooltip, popover
   - command (for command palette)
   - sheet (for mobile sidebar)
   - badge, separator, skeleton
3. Create the root layout with:
   - ThemeProvider (dark/light mode)
   - QueryClientProvider
   - ToastProvider
   - Zustand store initialization
4. Create placeholder pages for all routes
5. Set up the basic layout structure with sidebar

The application should be fully navigable with placeholder content after this prompt.
```

## Prompt 2.2: Implement Zustand Stores

```
Create the Zustand stores for the web application in `apps/web/src/store/`.

## Store Architecture

We'll use multiple stores with clear separation of concerns:

### workbenchStore.ts
Main application state:

```typescript
interface WorkbenchStore {
  // Current Context
  currentSiteKey: string | null;
  currentContainer: string;
  sites: Site[];
  
  // SDK Connection
  sdkConnected: boolean;
  sdkData: SDKData | null;
  
  // UI State
  sidebarOpen: boolean;
  sidebarCollapsed: boolean;
  activeTab: WorkbenchTab;
  
  // Loading States
  loadingSites: boolean;
  loadingConfig: boolean;
  
  // Actions
  setSiteKey: (siteKey: string) => void;
  setContainer: (container: string) => void;
  setSites: (sites: Site[]) => void;
  setSDKConnected: (connected: boolean) => void;
  setSDKData: (data: SDKData | null) => void;
  toggleSidebar: () => void;
  setActiveTab: (tab: WorkbenchTab) => void;
  
  // Async Actions
  loadSites: () => Promise<void>;
  switchContainer: (container: string) => Promise<void>;
  
  // Reset
  reset: () => void;
}
```

### configStore.ts
Configuration management:

```typescript
interface ConfigStore {
  // Config Data
  config: SDKConfig | null;
  originalConfig: SDKConfig | null; // For diff/reset
  
  // Edit State
  unsavedChanges: boolean;
  editHistory: EditHistoryEntry[];
  historyIndex: number;
  
  // Selection
  selectedStoryId: string | null;
  selectedPropertyId: string | null;
  selectedPagenameId: string | null;
  
  // Validation
  validationErrors: ValidationError[];
  validationWarnings: ValidationWarning[];
  
  // Actions
  setConfig: (config: SDKConfig) => void;
  updateConfig: (updates: Partial<SDKConfig>) => void;
  
  // Story Actions
  selectStory: (id: string | null) => void;
  addStory: (story: Omit<Story, 'id'>) => void;
  updateStory: (id: string, updates: Partial<Story>) => void;
  deleteStory: (id: string) => void;
  reorderStories: (fromIndex: number, toIndex: number) => void;
  
  // Property Actions
  selectProperty: (id: string | null) => void;
  addProperty: (property: Omit<PropertyDefinition, 'id'>) => void;
  updateProperty: (id: string, updates: Partial<PropertyDefinition>) => void;
  deleteProperty: (id: string) => void;
  
  // Pagename Actions
  selectPagename: (id: string | null) => void;
  addPagename: (pagename: Omit<PagenameDefinition, 'id'>) => void;
  updatePagename: (id: string, updates: Partial<PagenameDefinition>) => void;
  deletePagename: (id: string) => void;
  
  // History Actions
  undo: () => void;
  redo: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;
  
  // Save/Reset
  saveChanges: () => Promise<void>;
  discardChanges: () => void;
  
  // Validation
  validate: () => void;
  
  // Reset
  reset: () => void;
}
```

### aiStore.ts
AI assistant state:

```typescript
interface AIStore {
  // Panel State
  panelOpen: boolean;
  panelPosition: 'right' | 'bottom';
  panelSize: number;
  
  // Chat State
  messages: AIChatMessage[];
  isLoading: boolean;
  streamingMessage: string | null;
  
  // Context
  contextMode: 'docs' | 'config' | 'debug';
  attachedContext: AIAttachment[];
  
  // Suggestions
  suggestions: string[];
  
  // Actions
  togglePanel: () => void;
  setPanelPosition: (position: 'right' | 'bottom') => void;
  setPanelSize: (size: number) => void;
  
  // Chat Actions
  sendMessage: (content: string) => Promise<void>;
  cancelStream: () => void;
  clearMessages: () => void;
  
  // Context Actions
  setContextMode: (mode: 'docs' | 'config' | 'debug') => void;
  attachContext: (attachment: AIAttachment) => void;
  removeContext: (index: number) => void;
  clearContext: () => void;
  
  // Reset
  reset: () => void;
}
```

### settingsStore.ts
User settings with persistence:

```typescript
interface SettingsStore {
  // Appearance
  theme: 'light' | 'dark' | 'system';
  
  // Defaults
  defaultContainer: 'live' | 'draft';
  defaultSiteKey: string | null;
  
  // Features
  autoRefresh: boolean;
  refreshInterval: number;
  showDebugPanel: boolean;
  aiAssistantEnabled: boolean;
  
  // Editor
  codeEditorTheme: string;
  codeEditorFontSize: number;
  
  // Event Stream
  eventStreamMaxEntries: number;
  eventStreamFilter: string[];
  
  // Actions
  setTheme: (theme: 'light' | 'dark' | 'system') => void;
  setDefaultContainer: (container: 'live' | 'draft') => void;
  setDefaultSiteKey: (siteKey: string | null) => void;
  toggleAutoRefresh: () => void;
  setRefreshInterval: (interval: number) => void;
  toggleDebugPanel: () => void;
  toggleAIAssistant: () => void;
  setCodeEditorTheme: (theme: string) => void;
  setCodeEditorFontSize: (size: number) => void;
  setEventStreamMaxEntries: (max: number) => void;
  setEventStreamFilter: (filter: string[]) => void;
  
  // Reset
  resetToDefaults: () => void;
}
```

### debugStore.ts
Debug/event stream state:

```typescript
interface DebugStore {
  // Event Stream
  events: EventStreamEntry[];
  eventFilter: string;
  eventTypeFilter: SDKEventType[];
  paused: boolean;
  
  // SDK State Snapshot
  stateSnapshot: SDKData | null;
  snapshotTimestamp: number | null;
  
  // Story Debug
  activeDebugSession: StoryDebugSession | null;
  debugHistory: StoryDebugSession[];
  
  // Actions
  addEvent: (event: SDKEvent) => void;
  clearEvents: () => void;
  setEventFilter: (filter: string) => void;
  setEventTypeFilter: (types: SDKEventType[]) => void;
  togglePause: () => void;
  
  // Snapshot Actions
  takeSnapshot: () => void;
  clearSnapshot: () => void;
  
  // Debug Session Actions
  startDebugSession: (story: Story) => void;
  updateDebugSession: (updates: Partial<StoryDebugSession>) => void;
  endDebugSession: () => void;
  
  // Reset
  reset: () => void;
}
```

## Implementation Requirements

1. **Persistence**
   - settingsStore: Persist to localStorage
   - workbenchStore: Persist currentSiteKey, currentContainer
   - configStore: Persist editHistory (limited)

2. **Middleware**
   - Add devtools middleware for debugging
   - Add persist middleware where needed
   - Add immer middleware for immutable updates

3. **Subscriptions**
   - configStore should auto-validate on changes
   - debugStore should respect maxEntries limit

4. **Type Safety**
   - Full TypeScript types for all stores
   - Proper action typing
   - Selector types

5. **Performance**
   - Use selectors to prevent unnecessary re-renders
   - Memoize computed values
   - Efficient array operations

Create an index.ts that exports all stores and useful combined selectors.
```

## Prompt 2.3: Build Core Layout Components

```
Create the core layout components for the web application.

## Components to Create

### src/components/layout/Header.tsx
Top header bar with:
- Logo/brand
- Site selector dropdown (when site is selected)
- Container switcher (live/draft/sandbox)
- Quick actions (refresh, copy debug data)
- Settings button
- AI assistant toggle
- Theme toggle

### src/components/layout/Sidebar.tsx
Left sidebar navigation:
- Collapsible (icon-only mode)
- Navigation items:
  - Overview (dashboard icon)
  - Stories (workflow icon)
  - Properties (tag icon)
  - Pagenames (file icon)
  - Surveys (message-square icon)
  - Events (activity icon)
  - Debug (bug icon)
- Each item shows:
  - Icon
  - Label (hidden when collapsed)
  - Badge count (for stories, events)
- Active state highlighting
- Mobile responsive (slide-out sheet)

### src/components/layout/AIPanel.tsx
Resizable AI assistant panel:
- Position: right side or bottom (configurable)
- Resizable with drag handle
- Header with:
  - Title "AI Assistant"
  - Context mode selector (Docs/Config/Debug)
  - Close button
- Chat area (see ai/ components)
- Collapsible when not in use

### src/components/layout/WorkbenchLayout.tsx
Main layout wrapper combining all elements:
- Header (fixed top)
- Sidebar (fixed left)
- Main content area (scrollable)
- AI Panel (when open)
- Toast container
- Keyboard shortcuts handler

### src/app/(workbench)/layout.tsx
Route group layout:
- Initialize SDK bridge
- Load current site config
- Set up event subscriptions
- Render WorkbenchLayout

## Styling Requirements

1. **Theme Support**
   - Full dark/light mode
   - Smooth transitions
   - Consistent color tokens

2. **Responsive Design**
   - Desktop: Full sidebar, resizable AI panel
   - Tablet: Collapsible sidebar, bottom AI panel
   - Mobile: Sheet sidebar, full-screen AI panel

3. **Animations**
   - Sidebar collapse/expand
   - AI panel resize
   - Page transitions
   - Loading states

4. **Keyboard Navigation**
   - Cmd/Ctrl + K: Command palette
   - Cmd/Ctrl + B: Toggle sidebar
   - Cmd/Ctrl + J: Toggle AI panel
   - Escape: Close modals/panels

## Component Features

### SiteSelector (in workbench/)
- Dropdown showing all accessible sites
- Search/filter functionality
- Recent sites section
- Create sandbox option

### ContainerSwitcher (in workbench/)
- Segmented control or dropdown
- Options: live, draft, sandbox-*
- Visual indicator for current container
- Warning when switching from unsaved state

### QuickActions (in workbench/)
- Refresh config button
- Copy debug data button
- Export config button
- Reset state button
- Each with tooltip and keyboard shortcut

Use shadcn/ui components as the foundation. Ensure full accessibility with ARIA labels and keyboard support.
```

---

# Phase 3: Configuration Management

## Prompt 3.1: Build Config Viewer Components

```
Create components for viewing and editing SDK configurations.

## Components to Create

### src/components/workbench/ConfigViewer.tsx
Main configuration display:
- Tab interface: Raw JSON | Structured View
- Raw JSON tab:
  - Monaco editor (read-only by default)
  - Toggle edit mode
  - Syntax highlighting
  - Folding support
- Structured View tab:
  - Collapsible sections for each config area
  - Modules, Stories, Properties, Pagenames
  - Quick stats (counts, enabled/disabled)

### src/components/shared/JsonTree.tsx
Interactive JSON tree viewer:
- Collapsible nodes
- Type indicators (string, number, boolean, array, object)
- Path display on hover
- Copy value button
- Edit in place (when enabled)
- Search/filter
- Highlight matching paths

### src/components/shared/CodeEditor.tsx
Monaco editor wrapper:
- Props: value, onChange, language, readOnly, theme
- Auto-resize to content
- Custom themes (match app theme)
- JSON validation
- Schema-based autocomplete (for SDK config)
- Minimap optional
- Line numbers
- Error highlighting

### src/components/workbench/ConfigDiff.tsx
Side-by-side config comparison:
- Two-panel view
- Highlight additions (green)
- Highlight deletions (red)
- Highlight modifications (yellow)
- Collapsible unchanged sections
- Jump to next/prev change
- Stats: X added, Y removed, Z modified

### src/components/workbench/ConfigExporter.tsx
Export configuration dialog:
- Export formats: JSON, JSON (minified), JavaScript snippet
- Options:
  - Include/exclude stories
  - Include/exclude properties
  - Include/exclude custom code
- Copy to clipboard
- Download as file

### src/components/workbench/ConfigImporter.tsx
Import configuration dialog:
- Drop zone for file upload
- Paste JSON area
- Validation before import
- Preview changes (diff view)
- Merge options:
  - Replace all
  - Merge (add new, keep existing)
  - Selective import (checkboxes)

## Page Components

### src/app/(workbench)/[siteKey]/page.tsx
Site overview dashboard:
- Site info card (name, siteKey, region)
- Container status cards (live, draft, sandboxes)
- Quick stats:
  - Total stories (enabled/disabled)
  - Total properties
  - Total pagenames
  - SDK version
- Recent changes timeline
- Quick actions:
  - View full config
  - Create sandbox
  - Compare containers

### src/hooks/useConfig.ts
Configuration hook:
```typescript
function useConfig(siteKey: string, container: string) {
  // Fetch and cache config
  // Provide loading/error states
  // Auto-refresh capability
  // Return: { config, isLoading, error, refetch }
}
```

### src/hooks/useSite.ts
Site data hook:
```typescript
function useSite(siteKey: string) {
  // Fetch site details
  // Include container list
  // Return: { site, containers, isLoading, error }
}
```

## Implementation Details

1. **Monaco Editor Setup**
   - Load dynamically to reduce bundle size
   - Register JSON schema for autocomplete
   - Custom dark/light themes matching app

2. **JSON Tree**
   - Virtual scrolling for large configs
   - Lazy load deep nodes
   - Keyboard navigation

3. **Diff Algorithm**
   - Use deep-diff or similar library
   - Handle array reordering
   - Semantic diff for stories (by name)

4. **Performance**
   - Debounce editor changes
   - Virtualize large lists
   - Memoize expensive computations

Use React Query for data fetching with appropriate caching strategies.
```

## Prompt 3.2: Build Story Management Components

```
Create comprehensive story management and editing components.

## Components to Create

### src/components/stories/StoryList.tsx
List of all stories with:
- Search/filter bar
- Sort options (name, status, last modified)
- Filter by: enabled/disabled, has actions, has conditions
- Grid or list view toggle
- Bulk actions (enable/disable selected)
- Drag to reorder
- Quick create button

### src/components/stories/StoryCard.tsx
Individual story card:
- Story name (editable inline)
- Enabled/disabled toggle
- Status badge (active, blocked, pending)
- Step count summary (X conditions, Y actions)
- Repeat configuration display
- Last triggered timestamp
- Quick actions:
  - Edit
  - Duplicate
  - Test/Debug
  - Delete
- Expand to show step preview

### src/components/stories/StoryEditor.tsx
Full story editor:
- Header: Name input, enabled toggle, save/cancel buttons
- Steps list with drag-to-reorder
- Add step button (opens StepPicker)
- Each step shows:
  - Step type icon
  - Configuration summary
  - Edit/delete buttons
  - Drag handle
- Repeat configuration section
- Tags input
- Description textarea
- Validation errors display

### src/components/stories/StoryFlow.tsx
Visual flowchart using React Flow:
- Nodes for each step:
  - Start node
  - Condition nodes (diamond shape)
  - Action nodes (rectangle)
  - Utility nodes (rounded)
  - End node
- Edges showing flow
- Color coding:
  - Green: passed/will execute
  - Red: failed/blocked
  - Gray: not yet evaluated
- Click node to select/edit
- Zoom/pan controls
- Minimap for large stories
- Auto-layout algorithm

### src/components/stories/StepEditor.tsx
Step configuration editor:
- Dynamic form based on step type
- For condition steps:
  - Comparator dropdown
  - Value input (type-appropriate)
  - Test button (evaluate against current state)
- For action steps:
  - Action-specific options
  - Preview capability where applicable
- Validation feedback
- Documentation link

### src/components/stories/StepPicker.tsx
Step type selection modal:
- Categorized list:
  - Conditions (URL, selector, device, etc.)
  - Actions (surveys, recording, cookies, etc.)
  - Utilities (wait, demand, any/all/not)
- Search filter
- Each option shows:
  - Icon
  - Name
  - Brief description
- Click to add and open editor

### src/components/stories/ConditionBuilder.tsx
Visual condition builder for complex conditions:
- Drag-and-drop interface
- Support for nested any/all/not
- Preview expression as text
- Import from JSON
- Export to JSON

### src/components/stories/RepeatConfigEditor.tsx
Repeat behavior configuration:
- Radio options: Never, Always, Session, Custom
- Custom options:
  - After X days
  - After X page views
  - After X sessions
- Visual timeline preview

## Page Components

### src/app/(workbench)/[siteKey]/stories/page.tsx
Stories listing page:
- StoryList component
- Empty state with create button
- Bulk import/export

### src/app/(workbench)/[siteKey]/stories/[storyId]/page.tsx
Story detail/edit page:
- Two-panel layout:
  - Left: StoryEditor
  - Right: StoryFlow or StoryDebugger (toggle)
- Auto-save indicator
- Unsaved changes warning

## Hooks

### src/hooks/useStories.ts
```typescript
function useStories(siteKey: string, container: string) {
  // CRUD operations for stories
  // Optimistic updates
  // Return: { stories, addStory, updateStory, deleteStory, reorderStories }
}
```

### src/hooks/useStoryDebugger.ts
```typescript
function useStoryDebugger(story: Story) {
  // Evaluate story against current SDK state
  // Step-by-step execution
  // Return: { results, evaluate, stepThrough, reset }
}
```

## Implementation Details

1. **React Flow Setup**
   - Custom node types for each step category
   - Custom edge types with labels
   - Auto-layout using dagre
   - Save/restore viewport position

2. **Drag and Drop**
   - Use dnd-kit for drag operations
   - Support reorder and nesting
   - Visual drop indicators

3. **Form Handling**
   - Use react-hook-form
   - Zod validation schemas
   - Field-level validation

4. **Step Type Forms**
   - Create form schema for each step type
   - Type-safe value handling
   - Sensible defaults
```

---

# Phase 4: Story Debugging Tools

## Prompt 4.1: Build Story Debugger

```
Create the story debugging and testing components.

## Components to Create

### src/components/stories/StoryDebugger.tsx
Main debugger interface:
- Header:
  - Story name
  - Status indicator (running/passed/failed)
  - Controls: Run, Step, Reset, Speed slider
- Step timeline:
  - Vertical list of all steps
  - Current step highlighted
  - Each step shows:
    - Step type and config
    - Status icon (pending/running/passed/failed)
    - Actual vs expected values (for conditions)
    - Execution time
    - Detailed explanation
- Context panel:
  - Current SDK state relevant to step
  - Evaluated properties
  - DOM state (for selector conditions)
- Actions panel (when action step reached):
  - Preview what would happen
  - Execute button (in sandbox mode)
  - Skip button

### src/components/stories/StepResultDisplay.tsx
Detailed step result:
- Step type badge
- Configuration summary
- Result status with icon
- For conditions:
  - Expected value
  - Actual value
  - Comparator used
  - Pass/fail reason in plain English
- For actions:
  - What would happen
  - Preview if applicable
- Error details if failed
- Suggestions for fixing

### src/components/stories/ConditionTester.tsx
Standalone condition tester:
- Condition type selector
- Configuration form
- Current value display (from SDK)
- Manual value override for testing
- Test button
- Result with explanation
- "Add to story" button

### src/components/debug/StateMocker.tsx
Mock SDK state for testing:
- Form to set:
  - Current URL
  - Page views
  - Device type
  - Browser
  - Custom properties
  - Cookies
- Apply to debug session
- Reset to real values
- Save/load presets

### src/components/debug/ScenarioRunner.tsx
Run multiple scenarios:
- Create scenario:
  - Name
  - Initial state (URL, properties, etc.)
  - Expected story outcomes
- Run all scenarios
- Results summary
- Export/import scenarios

## Debug Features

### Real-time Evaluation
- Subscribe to SDK events
- Re-evaluate on state changes
- Show live updates in debugger
- Highlight changed values

### Step-through Mode
- Pause at each step
- Inspect state at that point
- Manual next/skip controls
- Breakpoint support

### Explanation Engine
Create detailed explanations for each condition:

```typescript
function explainConditionResult(step: ConditionStep, result: StepResult): string {
  // Generate human-readable explanation
  // Examples:
  // "URL check PASSED: Current URL '/checkout' contains '/checkout'"
  // "Page views check FAILED: Current page views (2) is not greater than (5)"
  // "Device check PASSED: Current device 'mobile' is in ['mobile', 'tablet']"
}
```

### Suggestion Engine
Suggest fixes for failed conditions:

```typescript
function suggestFixes(step: ConditionStep, result: StepResult): Suggestion[] {
  // Generate actionable suggestions
  // Examples:
  // "Navigate to a URL containing '/checkout' to pass this condition"
  // "Change the comparator from 'greater' to 'greaterOrEqual'"
  // "View 3 more pages to satisfy the page views requirement"
}
```

## Page Component

### src/app/(workbench)/[siteKey]/debug/page.tsx
Dedicated debug page:
- Story selector
- StoryDebugger component
- State inspector sidebar
- Event log
- Mock state controls

## Implementation Details

1. **Evaluation Engine**
   - Use sdk-bridge evaluator
   - Handle async conditions (selector wait)
   - Timeout handling
   - Error recovery

2. **State Management**
   - Use debugStore
   - Preserve debug history
   - Support replay

3. **Performance**
   - Efficient DOM queries
   - Debounce rapid state changes
   - Virtual scrolling for long step lists

4. **Accessibility**
   - Screen reader support for results
   - Keyboard navigation
   - Color-blind friendly status indicators
```

---

# Phase 5: Survey Testing Sandbox

## Prompt 5.1: Build Survey Preview Components

```
Create components for previewing and testing surveys.

## Components to Create

### src/components/surveys/SurveySelector.tsx
Survey selection interface:
- List of available surveys (from config)
- Search/filter
- Each survey shows:
  - Survey ID
  - Associated stories
  - Last shown timestamp
- Quick preview button
- Test in sandbox button

### src/components/surveys/SurveyPreview.tsx
Survey preview component:
- Mode selector: Modal, Embedded, Invite, Badge
- Device frame selector: Desktop, Tablet, Mobile
- Preview container:
  - Simulated browser frame
  - Survey rendered inside
  - Background page simulation
- Controls:
  - Trigger survey
  - Reset
  - Change mode
- Custom CSS input
- Responsive preview

### src/components/surveys/SurveySandbox.tsx
Full survey testing sandbox:
- Two-panel layout:
  - Left: Configuration
    - Survey selector
    - Display mode
    - Custom properties to pass
    - Trigger conditions
  - Right: Preview
    - Live survey preview
    - Interaction testing
    - Response capture
- Test scenarios:
  - Submit with responses
  - Close without submit
  - Multiple pages
- Response inspector:
  - Captured data
  - Properties passed
  - Events fired

### src/components/surveys/InvitePreview.tsx
Invite dialog preview:
- Configuration:
  - Title text
  - Message text
  - Accept button text
  - Decline button text
  - Position
- Preview showing configured invite
- Test accept/decline actions

### src/components/surveys/BadgePreview.tsx
Badge/persistent button preview:
- Configuration:
  - Badge text
  - Position
  - Icon
  - Pulse animation toggle
- Preview showing badge
- Click to expand behavior

### src/components/surveys/EmbedPreview.tsx
Embedded survey preview:
- Target selector input
- Preview page with placeholder content
- Embedded survey in context
- Size configuration

### src/components/surveys/SurveyEventLog.tsx
Survey-specific event log:
- Events: shown, interaction, page change, submitted, closed
- Timestamp
- Event data
- Filter by event type

## Page Component

### src/app/(workbench)/[siteKey]/surveys/page.tsx
Surveys page:
- Survey list from config
- SurveySandbox integration
- Quick access to stories that trigger surveys

## Mock Survey Rendering

Since we may not have access to actual survey content, create mock surveys:

```typescript
interface MockSurvey {
  id: string;
  type: 'rating' | 'nps' | 'text' | 'multi-choice' | 'contact';
  pages: MockSurveyPage[];
}

interface MockSurveyPage {
  questions: MockQuestion[];
}

interface MockQuestion {
  type: 'rating' | 'nps' | 'text' | 'radio' | 'checkbox' | 'dropdown';
  text: string;
  options?: string[];
  required?: boolean;
}
```

Create several mock survey templates:
1. Simple NPS (1 question)
2. Checkout satisfaction (3 questions)
3. Contact form (5 fields)
4. Full feedback survey (multi-page)

## Implementation Details

1. **Survey Frame**
   - Isolated iframe for preview
   - Message passing for events
   - Style injection for custom CSS

2. **Device Simulation**
   - CSS transforms for device frames
   - Touch event simulation for mobile
   - Viewport meta simulation

3. **Event Capture**
   - Hook into survey events
   - Log all interactions
   - Calculate engagement metrics

4. **State Management**
   - Track survey state
   - Handle multi-page surveys
   - Preserve responses during testing
```

---

# Phase 6: AI Assistant Integration

## Prompt 6.1: Build AI Assistant Package

```
Create the `packages/ai-assistant` package for AI-powered features.

## Files to Create

### src/assistant.ts
Main AI assistant class:

```typescript
import Anthropic from '@anthropic-ai/sdk';

interface AssistantConfig {
  apiKey?: string;
  model?: string;
  maxTokens?: number;
}

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

interface AssistantContext {
  mode: 'docs' | 'config' | 'debug';
  sdkDocs?: string;
  currentConfig?: SDKConfig;
  sdkState?: SDKData;
  selectedStory?: Story;
  errorContext?: string;
}

class SDKAssistant {
  private client: Anthropic;
  private conversationHistory: Message[];
  private context: AssistantContext;
  
  constructor(config: AssistantConfig);
  
  // Set context for RAG
  setContext(context: AssistantContext): void;
  
  // Send message and get response
  async chat(message: string): Promise<string>;
  
  // Streaming response
  async chatStream(
    message: string, 
    onChunk: (chunk: string) => void
  ): Promise<string>;
  
  // Tool use for structured outputs
  async generateStory(description: string): Promise<Story>;
  async generateCondition(description: string): Promise<StoryStep>;
  async analyzeConfig(config: SDKConfig): Promise<ConfigAnalysis>;
  async debugStory(story: Story, state: SDKData): Promise<DebugAnalysis>;
  async suggestFixes(story: Story, errors: StepResult[]): Promise<Suggestion[]>;
  
  // Clear conversation
  clearHistory(): void;
}
```

### src/context.ts
Context builder for RAG:

```typescript
// Build context string from various sources
function buildDocsContext(relevantDocs: string[]): string;
function buildConfigContext(config: SDKConfig): string;
function buildDebugContext(state: SDKData, events: SDKEvent[]): string;
function buildStoryContext(story: Story, results?: StepResult[]): string;

// Relevance scoring for docs
function findRelevantDocs(query: string, docs: Document[]): Document[];

// Context size management
function truncateContext(context: string, maxTokens: number): string;
```

### src/prompts.ts
System prompts for different modes:

```typescript
export const SYSTEM_PROMPTS = {
  docs: `You are an expert assistant for the Verint Unified WebSDK...`,
  config: `You are helping configure the Verint Unified WebSDK...`,
  debug: `You are debugging issues with the Verint Unified WebSDK...`,
};

export const TOOL_PROMPTS = {
  generateStory: `Generate a valid story configuration...`,
  analyzeConfig: `Analyze this SDK configuration...`,
  debugStory: `Debug why this story is not working...`,
};
```

### src/tools.ts
Function calling tools:

```typescript
export const TOOLS = [
  {
    name: 'generate_story',
    description: 'Generate a story configuration from natural language',
    input_schema: {
      type: 'object',
      properties: {
        name: { type: 'string' },
        description: { type: 'string' },
        conditions: { type: 'array', items: { type: 'string' } },
        action: { type: 'string' },
        repeat: { type: 'string' }
      },
      required: ['name', 'description', 'action']
    }
  },
  {
    name: 'generate_condition',
    description: 'Generate a single condition step',
    input_schema: { ... }
  },
  {
    name: 'validate_story',
    description: 'Validate a story configuration',
    input_schema: { ... }
  },
  {
    name: 'explain_error',
    description: 'Explain why a condition failed',
    input_schema: { ... }
  },
  {
    name: 'suggest_fix',
    description: 'Suggest how to fix a failing story',
    input_schema: { ... }
  }
];

// Tool execution handlers
export async function executeTool(
  name: string, 
  input: unknown, 
  context: AssistantContext
): Promise<unknown>;
```

### src/docs-loader.ts
SDK documentation loader:

```typescript
// Load and parse SDK docs from /docs folder
async function loadSDKDocs(): Promise<Document[]>;

// Chunk documents for embedding
function chunkDocuments(docs: Document[]): DocumentChunk[];

// Simple keyword-based retrieval (no vector DB needed)
function retrieveRelevant(query: string, chunks: DocumentChunk[]): DocumentChunk[];
```

## Integration Points

### Web App Integration
Create hooks and components in apps/web:

#### src/hooks/useAIChat.ts
```typescript
function useAIChat() {
  // Initialize assistant
  // Manage conversation state
  // Handle streaming
  // Return: { messages, sendMessage, isLoading, clearChat }
}
```

#### src/components/ai/ChatPanel.tsx
AI chat interface:
- Message history display
- Input with send button
- Streaming response display
- Context indicator (Docs/Config/Debug)
- Suggested prompts
- Code block rendering
- Copy button for code

#### src/components/ai/ChatMessage.tsx
Individual message component:
- User messages: right-aligned, blue
- Assistant messages: left-aligned, gray
- Markdown rendering
- Code syntax highlighting
- Tool call display
- Loading indicator for streaming

#### src/components/ai/SuggestionChips.tsx
Quick action suggestions:
- Context-aware suggestions
- Examples:
  - Docs mode: "How do I...", "What is..."
  - Config mode: "Create a story that...", "Add a property for..."
  - Debug mode: "Why isn't...", "How do I fix..."

## Example Interactions

### Docs Mode
User: "How do I show a survey only on mobile devices?"
Assistant: Explains checkDevice condition with example JSON

### Config Mode
User: "Create a story that shows a feedback survey after the user visits 3 pages and spends 30 seconds on the current page"
Assistant: Generates complete story JSON, offers to add to config

### Debug Mode
User: "Why isn't my checkout_survey story triggering?"
Assistant: Analyzes story against current state, identifies failing condition, suggests fix

## Implementation Details

1. **API Key Management**
   - Support environment variable
   - Support user-provided key
   - Secure storage

2. **Streaming**
   - Use Anthropic streaming API
   - Handle chunks properly
   - Show typing indicator

3. **Context Window Management**
   - Track token usage
   - Truncate context intelligently
   - Preserve important information

4. **Error Handling**
   - Rate limiting
   - API errors
   - Invalid responses
```

## Prompt 6.2: Build AI Chat UI Components

```
Create the AI chat interface components in apps/web.

## Components to Create

### src/components/ai/ChatPanel.tsx
Main chat panel:
- Header:
  - Title "AI Assistant"
  - Context mode tabs (Docs / Config / Debug)
  - Model indicator
  - Clear button
  - Close button
- Messages area:
  - Scrollable container
  - Auto-scroll to bottom
  - Load more for history
  - Empty state with suggestions
- Input area:
  - Expandable textarea
  - Send button
  - Attach context button
  - Character/token count
- Footer:
  - Powered by Claude badge
  - Keyboard shortcut hint

### src/components/ai/ChatMessage.tsx
Message display:
- Avatar (user icon / Claude icon)
- Timestamp
- Content with markdown:
  - Headings
  - Lists
  - Code blocks with syntax highlighting
  - Inline code
  - Links
  - Tables
- For assistant messages:
  - Copy full response button
  - Feedback buttons (helpful/not helpful)
- For code blocks:
  - Language label
  - Copy button
  - "Apply to config" button (for JSON)
  - "Test this" button (for stories)

### src/components/ai/ChatInput.tsx
Message input:
- Auto-resizing textarea
- Placeholder based on context mode
- Submit on Enter (Shift+Enter for newline)
- Cancel button when loading
- Attachment preview (attached context)
- Max length indicator

### src/components/ai/ContextAttachment.tsx
Attached context display:
- Type icon (config, story, error)
- Brief summary
- Remove button
- Expand to see full content

### src/components/ai/SuggestionChips.tsx
Suggested prompts:
- Horizontal scrollable list
- Context-aware suggestions:
  - Docs: "Explain conditions", "Show examples", "Best practices"
  - Config: "Create story", "Add property", "Validate config"
  - Debug: "Why not working", "Analyze errors", "Suggest fixes"
- Click to fill input

### src/components/ai/CodeBlockWithActions.tsx
Enhanced code block:
- Syntax highlighting (highlight.js or prism)
- Language detection
- Line numbers toggle
- Copy button
- For JSON:
  - Format/minify toggle
  - Validate button
  - "Add to config" button
  - "Preview" button (for stories)

### src/components/ai/ThinkingIndicator.tsx
Loading/thinking state:
- Animated dots
- "Claude is thinking..."
- Cancel button
- Time elapsed

### src/components/ai/ToolCallDisplay.tsx
When AI uses tools:
- Tool name badge
- Input parameters (collapsed)
- Output result (collapsed)
- Status indicator
- Error display if failed

## State Management

### src/store/aiStore.ts enhancements
Add:
- Pending tool calls
- Attached context items
- Token usage tracking
- Error state

### src/hooks/useAIChat.ts
```typescript
function useAIChat() {
  const { messages, isLoading, streamingContent, error } = useAIStore();
  
  const sendMessage = async (content: string) => {
    // Add user message
    // Build context
    // Call assistant
    // Handle streaming
    // Handle tool calls
    // Add assistant message
  };
  
  const attachContext = (type: string, content: unknown) => { ... };
  const removeContext = (index: number) => { ... };
  const clearChat = () => { ... };
  const regenerate = (messageId: string) => { ... };
  
  return {
    messages,
    isLoading,
    streamingContent,
    error,
    sendMessage,
    attachContext,
    removeContext,
    clearChat,
    regenerate
  };
}
```

## Styling

- Smooth animations for messages appearing
- Typing indicator animation
- Code block themes matching app theme
- Responsive layout
- Mobile-friendly input

## Keyboard Shortcuts

- Enter: Send message
- Shift+Enter: New line
- Escape: Cancel/close
- Cmd/Ctrl+K: Focus input
- Up arrow: Edit last message

## Accessibility

- Screen reader support
- ARIA live regions for new messages
- Focus management
- High contrast support
```

---

# Phase 7: Browser Extension

## Prompt 7.1: Create Chrome Extension Structure

```
Create the `apps/extension` Chrome extension for on-site SDK debugging.

## Extension Architecture

Manifest V3 extension with:
- Background service worker
- Content script (injected on pages with SDK)
- Popup (quick actions)
- Side panel (full debugging interface)

## Directory Structure

```
apps/extension/
├── package.json
├── vite.config.ts
├── tsconfig.json
├── manifest.json
│
├── src/
│   ├── background/
│   │   ├── index.ts           # Service worker entry
│   │   ├── messages.ts        # Message handling
│   │   └── storage.ts         # Chrome storage helpers
│   │
│   ├── content/
│   │   ├── index.ts           # Content script entry
│   │   ├── detector.ts        # SDK detection
│   │   ├── bridge.ts          # SDK communication
│   │   ├── injector.ts        # Script injection
│   │   └── ui.ts              # Floating panel
│   │
│   ├── popup/
│   │   ├── index.html
│   │   ├── main.tsx
│   │   ├── App.tsx
│   │   └── components/
│   │       ├── StatusCard.tsx
│   │       ├── QuickActions.tsx
│   │       └── SiteInfo.tsx
│   │
│   ├── panel/
│   │   ├── index.html
│   │   ├── main.tsx
│   │   ├── App.tsx
│   │   └── components/
│   │       ├── StoryDebugger.tsx
│   │       ├── EventStream.tsx
│   │       ├── ConfigViewer.tsx
│   │       └── AIChat.tsx
│   │
│   ├── shared/
│   │   ├── types.ts
│   │   ├── messages.ts        # Message type definitions
│   │   ├── constants.ts
│   │   └── utils.ts
│   │
│   └── styles/
│       └── globals.css
│
├── public/
│   ├── icons/
│   │   ├── icon16.png
│   │   ├── icon32.png
│   │   ├── icon48.png
│   │   └── icon128.png
│   └── images/
│
└── scripts/
    └── build.ts
```

## manifest.json

```json
{
  "manifest_version": 3,
  "name": "SDK Workbench",
  "version": "1.0.0",
  "description": "Debug and test Verint Unified WebSDK configurations",
  
  "permissions": [
    "activeTab",
    "storage",
    "sidePanel"
  ],
  
  "host_permissions": [
    "<all_urls>"
  ],
  
  "background": {
    "service_worker": "src/background/index.ts",
    "type": "module"
  },
  
  "content_scripts": [
    {
      "matches": ["<all_urls>"],
      "js": ["src/content/index.ts"],
      "run_at": "document_start"
    }
  ],
  
  "action": {
    "default_popup": "src/popup/index.html",
    "default_icon": {
      "16": "public/icons/icon16.png",
      "32": "public/icons/icon32.png",
      "48": "public/icons/icon48.png",
      "128": "public/icons/icon128.png"
    }
  },
  
  "side_panel": {
    "default_path": "src/panel/index.html"
  },
  
  "icons": {
    "16": "public/icons/icon16.png",
    "32": "public/icons/icon32.png",
    "48": "public/icons/icon48.png",
    "128": "public/icons/icon128.png"
  }
}
```

## Core Functionality

### Background Service Worker
- Listen for tab updates
- Manage SDK detection state
- Handle cross-script messaging
- Store user preferences
- Manage side panel

### Content Script
- Detect SDK presence on page
- Create bridge to page context (for SDK access)
- Inject floating debug panel
- Forward SDK events to extension
- Handle container switching

### Popup
- Show SDK detection status
- Quick container switch
- Link to open side panel
- Recent sites list

### Side Panel
- Full debugging interface
- Reuse components from web app where possible
- Story debugger
- Event stream
- Config viewer
- AI chat (if API key configured)

## Message Types

```typescript
// Content -> Background
type ContentMessage =
  | { type: 'SDK_DETECTED'; data: { siteKey: string; version: string } }
  | { type: 'SDK_NOT_FOUND' }
  | { type: 'SDK_EVENT'; data: SDKEvent }
  | { type: 'SDK_STATE_UPDATE'; data: SDKData };

// Background -> Content
type BackgroundMessage =
  | { type: 'GET_SDK_STATE' }
  | { type: 'SWITCH_CONTAINER'; data: { container: string } }
  | { type: 'INJECT_CONFIG'; data: { config: SDKConfig } }
  | { type: 'TEST_STORY'; data: { story: Story } }
  | { type: 'EVALUATE_STORY'; data: { story: Story } };

// Panel <-> Background
type PanelMessage =
  | { type: 'SUBSCRIBE_EVENTS' }
  | { type: 'UNSUBSCRIBE_EVENTS' }
  | { type: 'GET_CURRENT_STATE' }
  | { type: 'SEND_TO_CONTENT'; data: BackgroundMessage };
```

## Build Configuration

### vite.config.ts
- Multiple entry points (background, content, popup, panel)
- Chrome extension output format
- React support
- Tailwind CSS
- Hot reload in development

## Implementation Details

1. **SDK Bridge in Content Script**
   - Inject script into page context
   - Use window.postMessage for communication
   - Handle SDK not loaded yet (retry with polling)

2. **Floating Panel**
   - Draggable position
   - Minimize/expand
   - Persist position in storage
   - Shadow DOM for style isolation

3. **Side Panel**
   - Chrome Side Panel API
   - Responsive to width changes
   - Persistent across page navigation

4. **State Sync**
   - Sync state between popup, panel, and content
   - Use Chrome storage for persistence
   - Handle multiple tabs

Create the extension scaffolding with all configuration files and placeholder components.
```

---

# Phase 8: Advanced Features

## Prompt 8.1: Build Visual Story Builder

```
Create a visual drag-and-drop story builder using React Flow.

## Components to Create

### src/components/stories/VisualStoryBuilder.tsx
Main visual builder interface:
- Full-screen canvas with React Flow
- Left sidebar: Step palette
- Right sidebar: Step configuration
- Top toolbar: Save, Test, Zoom controls
- Bottom: Story metadata (name, repeat config)

### Step Palette
Draggable step templates:
- Conditions section:
  - URL Check
  - Selector Check
  - Device Check
  - Page Views Check
  - Property Check
  - Sampling Rate
- Actions section:
  - Show Modal Survey
  - Show Invite
  - Embed Survey
  - Start Recording
  - Set Cookie
  - Set Property
- Utilities section:
  - Wait
  - Demand Event
  - Any (OR group)
  - All (AND group)
  - Not (negate)

### Node Types

```typescript
// Custom node components for React Flow

const ConditionNode: React.FC<NodeProps> = ({ data }) => {
  // Diamond shape
  // Icon for condition type
  // Brief config summary
  // Status indicator (pass/fail)
  // Handles for connections
};

const ActionNode: React.FC<NodeProps> = ({ data }) => {
  // Rectangle shape
  // Icon for action type
  // Brief config summary
  // Single input handle
};

const GroupNode: React.FC<NodeProps> = ({ data }) => {
  // Container for nested nodes
  // Label (Any/All)
  // Expandable
  // Child nodes inside
};

const StartNode: React.FC<NodeProps> = () => {
  // Circle "Start"
  // Output handle only
};

const EndNode: React.FC<NodeProps> = () => {
  // Circle "End"
  // Input handle only
};
```

### Drag and Drop

Using React DnD or dnd-kit:
- Drag from palette to canvas
- Drop creates new node
- Drag existing nodes to reorder
- Drag to group nodes (any/all)
- Delete by dragging to trash or keyboard

### Auto-Layout

```typescript
function layoutStory(nodes: Node[], edges: Edge[]): { nodes: Node[], edges: Edge[] } {
  // Use dagre or similar algorithm
  // Vertical layout (top to bottom)
  // Group nodes expand to fit children
  // Minimize edge crossings
}
```

### Connection Rules

- Start node: only outgoing connections
- End node: only incoming connections
- Conditions: one input, one output (or two for branching)
- Actions: one input, one output
- Groups: internal connections between children

### Story to Flow Conversion

```typescript
function storyToFlow(story: Story): { nodes: Node[], edges: Edge[] } {
  // Convert story steps to nodes
  // Create edges for flow
  // Handle nested groups
}

function flowToStory(nodes: Node[], edges: Edge[]): Story {
  // Convert nodes back to steps
  // Determine order from edges
  // Reconstruct nested groups
}
```

### Configuration Panel

When a node is selected:
- Show step-specific form
- Live validation
- Test against current state
- Delete/duplicate buttons

### Testing Integration

- Run button evaluates current flow
- Nodes update with pass/fail status
- Click node to see detailed result
- Animate flow execution

## Page Integration

### src/app/(workbench)/[siteKey]/stories/builder/page.tsx
Dedicated builder page:
- Full-screen builder
- Load existing story or create new
- Save to config
- Export as JSON

Add toggle in story editor to switch between:
- Code view (JSON editor)
- Visual view (builder)

## Implementation Details

1. **React Flow Setup**
   - Custom node types
   - Custom edge types
   - Minimap
   - Controls
   - Background grid

2. **Performance**
   - Virtual rendering for large stories
   - Debounce layout calculations
   - Memoize node components

3. **Persistence**
   - Auto-save to localStorage
   - Warn on unsaved changes
   - Undo/redo support

4. **Accessibility**
   - Keyboard navigation
   - Screen reader descriptions
   - Focus management
```

## Prompt 8.2: Build Event Stream and Debug Tools

```
Create comprehensive event monitoring and debugging tools.

## Components to Create

### src/components/debug/EventStream.tsx
Real-time event monitor:
- Header:
  - Title "Event Stream"
  - Pause/resume button
  - Clear button
  - Filter input
  - Event type filter dropdown
- Event list:
  - Virtual scrolling for performance
  - Each event shows:
    - Timestamp (relative and absolute)
    - Event type badge (color-coded)
    - Brief summary
    - Expand for full data
  - Click to inspect in detail
- Footer:
  - Event count
  - Events per second
  - Export button

### src/components/debug/EventDetail.tsx
Expanded event view:
- Event type and timestamp
- Full event data (JSON tree)
- Related context:
  - Story that triggered it
  - Current state at time of event
- Copy button
- "Find similar" button

### src/components/debug/StateInspector.tsx
Current SDK state display:
- Tabbed sections:
  - Visitor (ID, page views, session)
  - Page (URL, pagename, referrer)
  - Device (type, OS, browser)
  - Properties (all CPPs)
  - Cookies (SDK cookies)
- Each value shows:
  - Current value
  - History (if changed)
- Refresh button
- Copy all button

### src/components/debug/CookieViewer.tsx
SDK cookie management:
- List all SDK cookies
- Each cookie shows:
  - Name
  - Value (parsed if JSON)
  - Expiry
  - Size
- Actions:
  - Edit value
  - Delete cookie
  - Copy value
- Add new cookie button (sandbox only)
- Clear all button (sandbox only)

### src/components/debug/StorageViewer.tsx
localStorage/sessionStorage viewer:
- Filter by SDK keys
- Show key, value, size
- Edit/delete capabilities
- Clear SDK storage button

### src/components/debug/NetworkLog.tsx
SDK network requests:
- Config fetches
- Survey loads
- Recording uploads
- Event sends
- Each request shows:
  - URL
  - Method
  - Status
  - Duration
  - Size
- Click for full request/response

### src/components/debug/ConsoleCapture.tsx
Captured console output:
- Filter SDK-related logs
- Log levels (info, warn, error)
- Stack traces for errors
- Timestamp
- Search/filter

### src/components/debug/DebugExport.tsx
Export debug data:
- Select what to include:
  - Config
  - State
  - Events (last N)
  - Cookies
  - Errors
- Export formats:
  - JSON (full)
  - JSON (minified)
  - Text summary
- Copy or download
- Share link (if backend support)

## Debug Page

### src/app/(workbench)/[siteKey]/debug/page.tsx
Comprehensive debug page:
- Grid layout with resizable panels
- Default layout:
  - Top left: StateInspector
  - Top right: EventStream
  - Bottom left: CookieViewer
  - Bottom right: ConsoleCapture
- Layout customization
- Save layout preference

## Real-time Features

### Event Subscription
```typescript
// In content script or SDK bridge
function subscribeToEvents(callback: (event: SDKEvent) => void) {
  // Subscribe to SDK events
  // Forward to debug store
  // Handle high-frequency events (debounce)
}
```

### State Polling
```typescript
// Poll SDK state at interval
function startStatePolling(interval: number) {
  // Get SDK data
  // Diff with previous
  // Emit changes
}
```

## Performance Considerations

1. **Virtual Scrolling**
   - Use react-virtual or similar
   - Only render visible events
   - Maintain scroll position

2. **Event Throttling**
   - Batch rapid events
   - Configurable max events
   - Auto-pause when tab hidden

3. **Memory Management**
   - Limit stored events
   - Clear old events periodically
   - Warn when approaching limit
```

---

# Phase 9: Testing & Documentation

## Prompt 9.1: Create Test Suite

```
Set up comprehensive testing for the SDK Workbench project.

## Testing Stack
- Vitest for unit tests
- React Testing Library for component tests
- Playwright for E2E tests
- MSW for API mocking

## Test Structure

```
sdk-workbench/
├── packages/
│   ├── types/
│   │   └── src/__tests__/
│   │       └── types.test.ts
│   │
│   ├── sdk-bridge/
│   │   └── src/__tests__/
│   │       ├── bridge.test.ts
│   │       ├── evaluator.test.ts
│   │       └── interceptor.test.ts
│   │
│   ├── mock-api/
│   │   └── src/__tests__/
│   │       ├── database.test.ts
│   │       ├── api.test.ts
│   │       └── seed-data.test.ts
│   │
│   └── ai-assistant/
│       └── src/__tests__/
│           ├── assistant.test.ts
│           ├── context.test.ts
│           └── tools.test.ts
│
├── apps/
│   └── web/
│       ├── src/__tests__/
│       │   ├── components/
│       │   │   ├── stories/
│       │   │   │   ├── StoryList.test.tsx
│       │   │   │   ├── StoryEditor.test.tsx
│       │   │   │   └── StoryFlow.test.tsx
│       │   │   ├── debug/
│       │   │   │   └── EventStream.test.tsx
│       │   │   └── ai/
│       │   │       └── ChatPanel.test.tsx
│       │   ├── hooks/
│       │   │   ├── useConfig.test.ts
│       │   │   └── useSDKBridge.test.ts
│       │   └── store/
│       │       ├── workbenchStore.test.ts
│       │       └── configStore.test.ts
│       │
│       └── e2e/
│           ├── navigation.spec.ts
│           ├── story-management.spec.ts
│           ├── debugging.spec.ts
│           └── ai-assistant.spec.ts
│
└── vitest.config.ts
```

## Test Categories

### Unit Tests (packages/)

#### sdk-bridge/evaluator.test.ts
Test all condition evaluators:
```typescript
describe('evaluateStep', () => {
  describe('checkUrl', () => {
    it('should pass when URL contains value', () => { ... });
    it('should fail when URL does not contain value', () => { ... });
    it('should handle regexp comparator', () => { ... });
    // Test all comparators
  });
  
  describe('checkPageViews', () => {
    it('should compare page views correctly', () => { ... });
    // Test numeric comparators
  });
  
  describe('checkSelector', () => {
    it('should detect existing elements', () => { ... });
    it('should handle visibility checks', () => { ... });
    // Test DOM conditions
  });
  
  // Test all condition types
});
```

#### mock-api/api.test.ts
Test all API operations:
```typescript
describe('MockConfiguratorAPI', () => {
  describe('sites', () => {
    it('should list all sites', () => { ... });
    it('should get site by key', () => { ... });
  });
  
  describe('configs', () => {
    it('should get config for container', () => { ... });
    it('should update config in sandbox', () => { ... });
    it('should reject updates to non-sandbox', () => { ... });
  });
  
  describe('stories', () => {
    it('should CRUD stories', () => { ... });
    it('should validate story on create', () => { ... });
  });
  
  describe('sandboxes', () => {
    it('should create sandbox from container', () => { ... });
    it('should delete sandbox', () => { ... });
  });
});
```

### Component Tests (apps/web/)

```typescript
// StoryEditor.test.tsx
describe('StoryEditor', () => {
  it('should render story details', () => { ... });
  it('should allow editing story name', () => { ... });
  it('should add new step', () => { ... });
  it('should reorder steps', () => { ... });
  it('should delete step', () => { ... });
  it('should show validation errors', () => { ... });
  it('should save changes', () => { ... });
});

// EventStream.test.tsx
describe('EventStream', () => {
  it('should display events', () => { ... });
  it('should filter events by type', () => { ... });
  it('should pause/resume stream', () => { ... });
  it('should clear events', () => { ... });
  it('should handle high volume', () => { ... });
});
```

### E2E Tests (Playwright)

```typescript
// story-management.spec.ts
test.describe('Story Management', () => {
  test('should create new story', async ({ page }) => {
    await page.goto('/demo-ecommerce/stories');
    await page.click('button:has-text("Create Story")');
    await page.fill('input[name="name"]', 'test_story');
    // Add steps...
    await page.click('button:has-text("Save")');
    await expect(page.locator('text=test_story')).toBeVisible();
  });
  
  test('should edit existing story', async ({ page }) => { ... });
  test('should delete story', async ({ page }) => { ... });
  test('should debug story', async ({ page }) => { ... });
});
```

## Mocking

### MSW Handlers
```typescript
// mocks/handlers.ts
export const handlers = [
  rest.get('/api/sites', (req, res, ctx) => {
    return res(ctx.json({ sites: mockSites }));
  }),
  // ... other handlers
];
```

### SDK Mock
```typescript
// mocks/sdk.ts
export const mockUnifiedSDK = {
  version: '1.0.0',
  siteKey: 'test-site',
  getData: () => mockSDKData,
  subscribe: vi.fn(),
  modules: {
    qa: {
      testConfig: vi.fn(),
      testStory: vi.fn(),
      overrideContainer: vi.fn(),
    },
    // ... other modules
  },
};
```

## Configuration

### vitest.config.ts
```typescript
export default defineConfig({
  test: {
    environment: 'jsdom',
    setupFiles: ['./test-setup.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      exclude: ['node_modules', 'test-setup.ts'],
    },
  },
});
```

### playwright.config.ts
```typescript
export default defineConfig({
  testDir: './e2e',
  use: {
    baseURL: 'http://localhost:3000',
    trace: 'on-first-retry',
  },
  webServer: {
    command: 'pnpm dev',
    port: 3000,
  },
});
```

## Coverage Goals
- Packages: 90%+ coverage
- Components: 80%+ coverage
- E2E: Critical user flows

Create the test setup files and example tests for each category.
```

## Prompt 9.2: Create Documentation

```
Create comprehensive documentation for the SDK Workbench project.

## Documentation Structure

```
sdk-workbench/
├── README.md                    # Project overview
├── CONTRIBUTING.md              # Contribution guidelines
├── CHANGELOG.md                 # Version history
│
├── docs/
│   ├── getting-started/
│   │   ├── installation.md
│   │   ├── quick-start.md
│   │   └── configuration.md
│   │
│   ├── guides/
│   │   ├── creating-stories.md
│   │   ├── debugging-stories.md
│   │   ├── using-ai-assistant.md
│   │   ├── testing-surveys.md
│   │   └── using-extension.md
│   │
│   ├── reference/
│   │   ├── api/
│   │   │   ├── sdk-bridge.md
│   │   │   ├── mock-api.md
│   │   │   └── ai-assistant.md
│   │   ├── components/
│   │   │   └── component-library.md
│   │   └── types/
│   │       └── type-reference.md
│   │
│   ├── architecture/
│   │   ├── overview.md
│   │   ├── data-flow.md
│   │   └── state-management.md
│   │
│   └── sdk-reference/           # SDK documentation for RAG
│       ├── api.md
│       ├── rules-engine.md
│       ├── conditions.md
│       ├── actions.md
│       ├── survey-engine.md
│       ├── recording-engine.md
│       ├── properties.md
│       ├── cookies.md
│       └── best-practices.md
```

## README.md

```markdown
# SDK Workbench

A comprehensive testing, debugging, and configuration tool for the Verint Unified WebSDK.

## Features

- 🔍 **Configuration Inspector** - View and edit SDK configurations
- 🐛 **Story Debugger** - Debug stories with real-time evaluation
- 🎯 **Condition Tester** - Test individual conditions
- 📊 **Event Monitor** - Real-time SDK event stream
- 🤖 **AI Assistant** - Get help from Claude for SDK questions
- 🧪 **Survey Sandbox** - Preview surveys before deployment
- 🔄 **Container Switching** - Switch between live/draft/sandbox
- 📦 **Personal Sandboxes** - Experiment without affecting production

## Quick Start

\`\`\`bash
# Clone the repository
git clone https://github.com/your-org/sdk-workbench.git
cd sdk-workbench

# Install dependencies
pnpm install

# Set up environment
cp .env.example .env.local
# Edit .env.local with your settings

# Start development server
pnpm dev
\`\`\`

## Project Structure

- `apps/web` - Next.js web application
- `apps/extension` - Chrome browser extension
- `packages/types` - Shared TypeScript types
- `packages/sdk-bridge` - SDK interaction layer
- `packages/mock-api` - Local mock API
- `packages/ai-assistant` - AI features

## Documentation

- [Getting Started](./docs/getting-started/installation.md)
- [User Guides](./docs/guides/)
- [API Reference](./docs/reference/)
- [Architecture](./docs/architecture/)

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md)

## License

MIT
```

## Key Documentation Files

### docs/getting-started/quick-start.md
Step-by-step guide to using the workbench:
1. Opening the application
2. Selecting a site
3. Viewing configuration
4. Creating a story
5. Testing a story
6. Using AI assistant

### docs/guides/debugging-stories.md
Comprehensive debugging guide:
- Understanding story flow
- Using the debugger
- Interpreting results
- Common issues and fixes
- Using mock state

### docs/guides/using-ai-assistant.md
AI assistant guide:
- Available modes (Docs/Config/Debug)
- Example prompts
- Generating stories
- Getting debugging help
- Best practices

### docs/architecture/overview.md
Technical architecture:
- Monorepo structure
- Package dependencies
- Data flow diagram
- State management
- Extension architecture

### docs/sdk-reference/conditions.md
Complete conditions reference (for RAG):
- All condition types
- All comparators
- Examples for each
- Common patterns
- Gotchas and tips

## Inline Documentation

Ensure all code has:
- JSDoc comments on exports
- README in each package
- Type documentation
- Example usage in comments

## API Documentation

Generate API docs from TypeScript:
- Use TypeDoc or similar
- Include in docs/reference/api/
- Auto-generate on build

Create all documentation files with comprehensive content.
```

---

# Appendix: SDK Documentation for RAG

## Prompt A.1: Create SDK Reference Documentation

```
Create the SDK reference documentation files in the `docs/sdk-reference/` folder. These will be used by the AI assistant for RAG (Retrieval Augmented Generation).

Based on the Verint Unified WebSDK documentation provided earlier, create comprehensive markdown files covering:

### docs/sdk-reference/api.md
Complete API reference:
- window.unifiedSDK object
- All methods (getData, subscribe, run, use, showConsole)
- All modules and their methods
- Event types and payloads
- Code examples for each

### docs/sdk-reference/rules-engine.md
Rules Engine documentation:
- Story structure and lifecycle
- Step execution order
- Condition evaluation
- Action execution
- Repeat behavior
- Story states

### docs/sdk-reference/conditions.md
All condition types:
- checkUrl (all comparators with examples)
- checkSelector (exist, visible, inViewport)
- checkDevice
- checkBrowser
- checkPageViews
- checkPageTime
- checkProperty
- checkCookie
- samplingRate
- surveyShown
- checkDate
- checkTime

For each:
- Description
- Parameters
- Comparators available
- Example JSON
- Common use cases
- Gotchas

### docs/sdk-reference/actions.md
All action types:
- showModalSurvey
- showInvite
- embedSurvey
- showBadge
- startSessionRecording
- setCookie
- setProperty
- triggerEvent
- executeCode

For each:
- Description
- Parameters
- Options
- Example JSON
- Best practices

### docs/sdk-reference/survey-engine.md
Survey functionality:
- Survey types (modal, embedded, invite, badge)
- Configuration options
- Custom exports
- Survey chaining
- Event handling
- Styling/CSS customization

### docs/sdk-reference/recording-engine.md
Session recording:
- Starting/stopping recordings
- Masking sensitive data
- Configuration options
- Data collection
- Best practices for privacy

### docs/sdk-reference/properties.md
Properties (CPPs) documentation:
- Default properties
- Custom property types
- Property sources (dataLayer, JS, cookie, URL, meta)
- Setting properties via API
- Using properties in conditions

### docs/sdk-reference/cookies.md
Cookie management:
- SDK cookies and their purposes
- Cookie lifetime (7-day max)
- Session vs persistent
- Setting custom cookies
- Reading cookies in conditions
- Privacy considerations

### docs/sdk-reference/best-practices.md
Best practices guide:
- Story design patterns
- Performance optimization
- Privacy compliance
- Common mistakes
- Testing strategies
- Troubleshooting tips

Each file should be:
- Well-structured with clear headings
- Include code examples
- Cross-reference related topics
- Use consistent terminology
- Be optimized for RAG retrieval (clear sections, keywords)
```

---

# Summary: Execution Order

Execute the prompts in this order:

1. **Phase 0**: Project initialization and structure
2. **Phase 1.1**: TypeScript types
3. **Phase 1.2**: SDK Bridge package
4. **Phase 1.3**: Mock API package
5. **Phase 2.1**: Next.js app structure
6. **Phase 2.2**: Zustand stores
7. **Phase 2.3**: Layout components
8. **Phase 3.1**: Config viewer components
9. **Phase 3.2**: Story management components
10. **Phase 4.1**: Story debugger
11. **Phase 5.1**: Survey preview
12. **Phase 6.1**: AI assistant package
13. **Phase 6.2**: AI chat UI
14. **Phase 7.1**: Browser extension
15. **Phase 8.1**: Visual story builder
16. **Phase 8.2**: Event stream and debug tools
17. **Phase 9.1**: Test suite
18. **Phase 9.2**: Documentation
19. **Appendix A.1**: SDK reference for RAG

Each prompt is self-contained but builds on previous work. Check that dependencies are met before starting each phase.
