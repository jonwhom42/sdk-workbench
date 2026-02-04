/**
 * UI-specific types for the Workbench application
 */

import type { SDKConfig, PropertyDefinition, PagenameDefinition } from "./config.types";
import type { SDKData, SDKEvent, StepResult, SurveyMode } from "./sdk.types";
import type { Story, StoryStep } from "./story.types";
import type { Site } from "./api.types";

// ============================================================================
// Workbench State
// ============================================================================

/** Main workbench application state */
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

/** Available workbench tabs */
export type WorkbenchTab =
  | "overview"
  | "stories"
  | "properties"
  | "pagenames"
  | "surveys"
  | "recordings"
  | "events"
  | "debug";

/** Edit history entry for undo/redo */
export interface EditHistoryEntry {
  id: string;
  type: "create" | "update" | "delete";
  target: "story" | "property" | "pagename" | "config";
  timestamp: number;
  before?: unknown;
  after?: unknown;
  description: string;
}

// ============================================================================
// Story Debugger
// ============================================================================

/** Active debugging session */
export interface StoryDebugSession {
  story: Story;
  evaluations: StepEvaluation[];
  startedAt: number;
  status: "running" | "completed" | "failed";
  currentStepIndex: number;
}

/** Individual step evaluation state */
export interface StepEvaluation {
  step: StoryStep;
  index: number;
  status: "pending" | "evaluating" | "passed" | "failed" | "skipped";
  result?: StepResult;
  duration?: number;
}

// ============================================================================
// Survey Preview
// ============================================================================

/** Survey preview configuration */
export interface SurveyPreviewConfig {
  surveyId: string;
  mode: SurveyMode;
  customCSS?: string;
  mockResponses?: Record<string, unknown>;
}

// ============================================================================
// Event Stream
// ============================================================================

/** Entry in the event stream viewer */
export interface EventStreamEntry {
  id: string;
  event: SDKEvent;
  receivedAt: number;
  highlighted?: boolean;
  filtered?: boolean;
}

/** Event stream filter configuration */
export interface EventStreamFilter {
  types?: string[];
  search?: string;
  startTime?: number;
  endTime?: number;
}

// ============================================================================
// AI Assistant
// ============================================================================

/** AI chat message */
export interface AIChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: number;

  /** For assistant messages - thinking process */
  thinking?: string;
  /** Tool calls made during response */
  toolCalls?: AIToolCall[];

  /** Message attachments */
  attachments?: AIAttachment[];
}

/** AI tool call record */
export interface AIToolCall {
  tool: string;
  input: unknown;
  output?: unknown;
  status: "pending" | "running" | "completed" | "error";
}

/** AI message attachment */
export interface AIAttachment {
  type: "config" | "story" | "error" | "code";
  content: unknown;
  title?: string;
}

/** AI assistant mode */
export type AIAssistantMode = "docs" | "config" | "debug";

/** AI mode alias for convenience */
export type AIMode = AIAssistantMode;

/** AI context for message scope */
export interface AIContext {
  siteKey?: string;
  container?: string;
  storyId?: string;
  url?: string;
  mode?: AIMode;
}

/** AI message for chat display */
export interface AIMessage {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  timestamp: number;
  context?: AIContext;
  /** For assistant messages - thinking process */
  thinking?: string;
  /** Tool calls made during response */
  toolCalls?: AIToolCall[];
  /** Message attachments */
  attachments?: AIAttachment[];
}

/** AI assistant conversation */
export interface AIConversation {
  id: string;
  mode: AIAssistantMode;
  messages: AIChatMessage[];
  createdAt: number;
  updatedAt: number;
  title?: string;
}

// ============================================================================
// Flow Visualization (React Flow)
// ============================================================================

/** Node in story flow diagram */
export interface StoryFlowNode {
  id: string;
  type: "condition" | "action" | "utility" | "start" | "end";
  data: {
    step?: StoryStep;
    label: string;
    status?: "pending" | "passed" | "failed" | "running";
  };
  position: { x: number; y: number };
}

/** Edge in story flow diagram */
export interface StoryFlowEdge {
  id: string;
  source: string;
  target: string;
  label?: string;
  type?: "success" | "failure" | "default";
}

// ============================================================================
// Toast/Notification
// ============================================================================

/** Notification/toast message */
export interface Notification {
  id: string;
  type: "success" | "error" | "warning" | "info";
  title: string;
  message?: string;
  duration?: number;
  action?: {
    label: string;
    onClick: () => void;
  };
}

// ============================================================================
// Settings
// ============================================================================

/** Workbench user settings */
export interface WorkbenchSettings {
  theme: "light" | "dark" | "system";
  defaultContainer: "live" | "draft";
  autoRefresh: boolean;
  refreshInterval: number;
  showDebugPanel: boolean;
  aiAssistantEnabled: boolean;
  eventStreamMaxEntries: number;
  codeEditorTheme: string;
}

// ============================================================================
// Search/Filter
// ============================================================================

/** Story filter options */
export interface StoryFilter {
  search?: string;
  enabled?: boolean;
  tags?: string[];
  hasAction?: string;
  hasCondition?: string;
}

/** Property filter options */
export interface PropertyFilter {
  search?: string;
  type?: PropertyDefinition["type"];
}

/** Pagename filter options */
export interface PagenameFilter {
  search?: string;
  type?: PagenameDefinition["type"];
}
