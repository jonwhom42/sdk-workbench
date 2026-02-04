/**
 * Story (Rules Engine) types
 */

import type { CookieOptions, RecordingOptions } from "./sdk.types";

// ============================================================================
// Story Definition
// ============================================================================

/** A story is a sequence of condition and action steps */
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

  /** Marker for sandbox-created stories */
  _sandbox?: boolean;
}

/** Union of all step types */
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

/** Check current URL */
export interface CheckUrlStep {
  type: "checkUrl";
  comparator: StringComparator;
  value: string;
}

/** Check DOM element existence/visibility */
export interface CheckSelectorStep {
  type: "checkSelector";
  comparator: "exist" | "notExist" | "visible" | "inViewport";
  /** CSS selector */
  value: string;
}

/** Check device type */
export interface CheckDeviceStep {
  type: "checkDevice";
  comparator: "is" | "isNot" | "in" | "notIn";
  value: DeviceType | DeviceType[];
}

export type DeviceType = "desktop" | "tablet" | "mobile";

/** Check browser */
export interface CheckBrowserStep {
  type: "checkBrowser";
  comparator: "is" | "isNot" | "in" | "notIn";
  /** Browser name(s) */
  value: string | string[];
}

/** Check page view count */
export interface CheckPageViewsStep {
  type: "checkPageViews";
  comparator: NumericComparator;
  value: number;
  scope?: "total" | "session";
}

/** Check time spent on page */
export interface CheckPageTimeStep {
  type: "checkPageTime";
  comparator: NumericComparator;
  /** Time in milliseconds */
  value: number;
}

/** Check custom property (CPP) value */
export interface CheckPropertyStep {
  type: "checkProperty";
  property: string;
  comparator: AnyComparator;
  value: unknown;
}

/** Check cookie value */
export interface CheckCookieStep {
  type: "checkCookie";
  cookie: string;
  comparator: StringComparator | "exist" | "notExist";
  value?: string;
}

/** Random sampling */
export interface SamplingRateStep {
  type: "samplingRate";
  /** Percentage 0-100 */
  value: number;
}

/** Check if survey was shown */
export interface SurveyShownStep {
  type: "surveyShown";
  comparator: "is" | "isNot";
  value: boolean;
  /** Specific survey or any */
  surveyId?: string;
}

/** Check date range */
export interface CheckDateStep {
  type: "checkDate";
  comparator: "before" | "after" | "between";
  /** ISO date string(s) */
  value: string | [string, string];
}

/** Check time of day */
export interface CheckTimeStep {
  type: "checkTime";
  comparator: "between";
  /** HH:MM format */
  value: [string, string];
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

/** Show modal survey */
export interface ShowModalSurveyStep {
  type: "showModalSurvey";
  surveyId: string;
  options?: SurveyOptions;
}

/** Show survey invitation */
export interface ShowInviteStep {
  type: "showInvite";
  surveyId: string;
  inviteConfig?: InviteConfig;
}

/** Embed survey in page */
export interface EmbedSurveyStep {
  type: "embedSurvey";
  surveyId: string;
  selector: string;
  options?: EmbedOptions;
}

/** Show persistent badge button */
export interface ShowBadgeStep {
  type: "showBadge";
  surveyId: string;
  badgeConfig?: BadgeConfig;
}

/** Start session recording */
export interface StartRecordingStep {
  type: "startSessionRecording";
  options?: RecordingOptions;
}

/** Set a cookie */
export interface SetCookieStep {
  type: "setCookie";
  name: string;
  value: string;
  options?: CookieOptions;
}

/** Set a custom property */
export interface SetPropertyStep {
  type: "setProperty";
  name: string;
  value: unknown;
}

/** Trigger a custom event */
export interface TriggerEventStep {
  type: "triggerEvent";
  event: string;
  data?: unknown;
}

/** Execute custom JavaScript */
export interface ExecuteCodeStep {
  type: "executeCode";
  code: string;
}

// ============================================================================
// UTILITY STEPS
// ============================================================================

export type UtilityStep = WaitStep | DemandStep | AnyStep | AllStep | NotStep;

/** Wait for specified time */
export interface WaitStep {
  type: "wait";
  /** Time in milliseconds */
  value: number;
}

/** Wait for event/trigger */
export interface DemandStep {
  type: "demand";
  /** Event name, e.g., 'exitIntent', 'scroll:50', 'click:.button' */
  event: string;
  timeout?: number;
}

/** OR logic wrapper - passes if any child passes */
export interface AnyStep {
  type: "any";
  steps: StoryStep[];
}

/** AND logic wrapper - passes if all children pass */
export interface AllStep {
  type: "all";
  steps: StoryStep[];
}

/** NOT logic wrapper - inverts child result */
export interface NotStep {
  type: "not";
  step: StoryStep;
}

// ============================================================================
// COMPARATORS
// ============================================================================

/** String comparison operators */
export type StringComparator =
  | "is"
  | "isNot"
  | "contains"
  | "containsNot"
  | "startsWith"
  | "endsWith"
  | "regexp";

/** Numeric comparison operators */
export type NumericComparator =
  | "is"
  | "isNot"
  | "greater"
  | "less"
  | "greaterOrEqual"
  | "lessOrEqual"
  | "between";

/** Any comparison operator */
export type AnyComparator =
  | StringComparator
  | NumericComparator
  | "exist"
  | "notExist"
  | "in"
  | "notIn";

// ============================================================================
// REPEAT CONFIGURATION
// ============================================================================

/** How often a story can repeat */
export type RepeatConfig =
  | "never"
  | "always"
  | "session"
  | { type: "days"; value: number }
  | { type: "pageViews"; value: number }
  | { type: "sessions"; value: number };

// ============================================================================
// SURVEY/RECORDING OPTIONS
// ============================================================================

/** Modal survey options */
export interface SurveyOptions {
  position?: "center" | "top" | "bottom" | "left" | "right";
  animation?: "fade" | "slide" | "none";
  closeOnOverlay?: boolean;
  customCSS?: string;
}

/** Survey invitation config */
export interface InviteConfig {
  title?: string;
  message?: string;
  acceptText?: string;
  declineText?: string;
  position?: "center" | "bottom-right" | "bottom-left";
  delay?: number;
}

/** Embedded survey options */
export interface EmbedOptions {
  width?: string;
  height?: string;
  scrolling?: boolean;
}

/** Badge button config */
export interface BadgeConfig {
  text?: string;
  position?: "bottom-right" | "bottom-left" | "right" | "left";
  icon?: string;
  pulseAnimation?: boolean;
}
