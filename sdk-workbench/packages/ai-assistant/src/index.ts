/**
 * @workbench/ai-assistant
 *
 * AI assistant integration with Claude for SDK Workbench.
 * Provides documentation help, config generation, and debugging assistance.
 */

import type {
  AIChatMessage,
  AIAssistantMode,
  AIConversation,
} from "@workbench/types";

/** AI Assistant configuration */
export interface AssistantConfig {
  apiKey?: string;
  model?: string;
  maxTokens?: number;
}

/** AI Assistant instance (placeholder - will be expanded in Phase 6) */
export const aiAssistant = {
  /** Initialize the assistant */
  init: (_config: AssistantConfig): void => {},

  /** Send a message and get a response */
  chat: async (
    _message: string,
    _mode: AIAssistantMode,
  ): Promise<AIChatMessage | null> => null,

  /** Get conversation history */
  getConversation: (): AIConversation | null => null,

  /** Clear conversation */
  clearConversation: (): void => {},
};

// Re-export types for convenience
export type { AIChatMessage, AIAssistantMode, AIConversation };
