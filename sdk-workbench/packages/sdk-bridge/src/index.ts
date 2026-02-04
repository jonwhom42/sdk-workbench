/**
 * @workbench/sdk-bridge
 *
 * SDK interaction layer for communicating with the Verint Unified WebSDK.
 * Provides a unified interface for both the web app and extension.
 */

// Main SDK Bridge
export {
  SDKBridge,
  getSDKBridge,
  resetSDKBridge,
  sdkBridge,
} from './bridge';

export type {
  BridgeMode,
  BridgeConfig,
  BridgeState,
} from './bridge';

// Event Emitter
export {
  SDKEventEmitter,
  sdkEvents,
} from './events';

export type {
  EventCallback,
  UnsubscribeFn,
  EventHistoryEntry,
  EventFilter,
} from './events';

// Story Evaluator
export {
  StoryEvaluator,
  storyEvaluator,
} from './evaluator';

export type {
  EvaluationContext,
  EvaluatorOptions,
} from './evaluator';

// Network Interceptor
export {
  NetworkInterceptor,
  networkInterceptor,
} from './interceptor';

export type {
  InterceptorConfig,
  InterceptedRequest,
  InterceptHandler,
} from './interceptor';

// Re-export types from @workbench/types for convenience
export type {
  UnifiedSDK,
  SDKData,
  SDKEvent,
  SDKEventType,
  SDKConfig,
  Story,
  StoryStep,
  StoryState,
  StepResult,
  DeviceInfo,
  BrowserInfo,
  VisitorInfo,
  QAModule,
  ConfigModule,
} from '@workbench/types';
