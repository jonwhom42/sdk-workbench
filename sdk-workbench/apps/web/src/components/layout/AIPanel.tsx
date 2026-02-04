'use client';

import * as React from 'react';
import {
  X,
  Send,
  Loader2,
  Trash2,
  MessageSquare,
  Maximize2,
  Minimize2,
  Bot,
  Plus,
  History,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useWorkbenchStore, useAIStore } from '@/store';
import {
  AIModeTabs,
  AIQuickActions,
  AIChatMessage,
  AITypingIndicator,
  AIContextBadge,
} from '@/components/ai';
import type { AIMode, AIContext } from '@workbench/types';

// Demo responses for different modes
const DEMO_RESPONSES: Record<AIMode, Record<string, string>> = {
  docs: {
    default: `I can help you understand the SDK documentation. Here are some things I can explain:

- **Stories**: A sequence of conditions and actions that define behavior
- **CPPs (Custom Page Properties)**: User-defined data from the page
- **Pagenames**: URL pattern matching rules
- **Conditions**: Steps that evaluate to true/false
- **Actions**: Steps that execute behavior

What would you like to know more about?`,
    story: `A **Story** in the SDK is a sequence of condition and action steps that define when and how to display surveys, record sessions, or execute custom code.

**Key Concepts:**
- Stories are evaluated from top to bottom
- All conditions must pass for actions to execute
- You can use utility steps like \`wait\`, \`any\`, and \`all\` for flow control

\`\`\`json
{
  "id": "homepage-survey",
  "name": "Homepage Survey",
  "enabled": true,
  "steps": [
    { "type": "checkUrl", "pattern": "/home", "comparator": "contains" },
    { "type": "wait", "duration": 5000 },
    { "type": "showModalSurvey", "surveyId": "survey-1" }
  ]
}
\`\`\``,
    conditions: `The SDK supports various **condition** step types:

| Condition | Description |
|-----------|-------------|
| \`checkUrl\` | Match URL patterns |
| \`checkSelector\` | Check DOM element presence |
| \`checkDevice\` | Detect device type |
| \`checkBrowser\` | Browser detection |
| \`checkPageViews\` | Page view count |
| \`checkPageTime\` | Time spent on page |
| \`checkProperty\` | CPP value check |
| \`checkCookie\` | Cookie value check |
| \`samplingRate\` | Random percentage |
| \`surveyShown\` | Previous survey check |`,
  },
  config: {
    default: `I can help you generate SDK configurations. Tell me what you want to achieve and I'll create the appropriate story, properties, or pagenames.

**Example requests:**
- "Create a story that shows a survey after 30 seconds on the homepage"
- "Add a CPP to capture the user's subscription tier"
- "Create a pagename pattern for all product pages"`,
    survey: `Here's a story configuration to show a modal survey after 30 seconds on the homepage:

\`\`\`json
{
  "id": "homepage-survey-30s",
  "name": "Homepage Survey (30s delay)",
  "enabled": true,
  "tags": ["homepage", "survey"],
  "steps": [
    {
      "type": "checkUrl",
      "pattern": "^/($|home)",
      "comparator": "regexp"
    },
    {
      "type": "wait",
      "duration": 30000
    },
    {
      "type": "samplingRate",
      "rate": 10
    },
    {
      "type": "surveyShown",
      "surveyId": "homepage-survey",
      "within": 604800000,
      "invert": true
    },
    {
      "type": "showModalSurvey",
      "surveyId": "homepage-survey",
      "options": {
        "closeOnComplete": true,
        "closeOnOverlayClick": false
      }
    }
  ]
}
\`\`\`

This story:
1. Checks if the user is on the homepage
2. Waits 30 seconds
3. Only triggers for 10% of visitors (sampling)
4. Ensures the survey wasn't shown in the last 7 days
5. Shows the modal survey`,
  },
  debug: {
    default: `I can help you debug SDK issues. Share details about:

- Which story isn't working as expected
- What conditions are failing
- Any console errors you're seeing

I'll analyze the configuration and help identify the problem.`,
    failing: `Based on the story evaluation, I can see the following issues:

**Failing Conditions:**

1. **checkUrl** (Step 1) - **FAILED**
   - Expected pattern: \`/products/*\`
   - Actual URL: \`/shop/products/item-123\`
   - **Fix**: Update pattern to \`/shop/products/*\` or use regexp for more flexibility

2. **checkProperty** (Step 3) - **FAILED**
   - Property \`userTier\` is not defined
   - **Fix**: Ensure the CPP is being set before this story runs

\`\`\`json
{
  "type": "checkUrl",
  "pattern": "/(shop/)?products/",
  "comparator": "regexp"
}
\`\`\`

Would you like me to generate a fixed version of the story?`,
  },
};

interface AIPanelProps {
  className?: string;
}

export function AIPanel({ className }: AIPanelProps): React.ReactElement | null {
  const { aiPanelOpen, setAiPanelOpen, currentSiteKey, currentContainer } = useWorkbenchStore();
  const {
    sessions,
    currentSessionId,
    isStreaming,
    streamingContent,
    inputValue,
    isExpanded,
    setInputValue,
    setIsExpanded,
    createSession,
    selectSession,
    getCurrentSession,
    addMessage,
    clearMessages,
    startStreaming,
    appendStreamContent,
    finishStreaming,
  } = useAIStore();

  const [mode, setMode] = React.useState<AIMode>('docs');
  const inputRef = React.useRef<HTMLTextAreaElement>(null);
  const messagesEndRef = React.useRef<HTMLDivElement>(null);

  const currentSession = getCurrentSession();
  const messages = currentSession?.messages || [];

  // Build context from current state
  const context: AIContext = React.useMemo(() => ({
    siteKey: currentSiteKey || undefined,
    container: currentContainer || undefined,
    mode,
  }), [currentSiteKey, currentContainer, mode]);

  // Auto-scroll to bottom when messages change
  React.useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, streamingContent]);

  // Focus input when panel opens
  React.useEffect(() => {
    if (aiPanelOpen) {
      inputRef.current?.focus();
    }
  }, [aiPanelOpen]);

  if (!aiPanelOpen) {
    return null;
  }

  const handleSubmit = (e: React.FormEvent): void => {
    e.preventDefault();
    if (!inputValue.trim() || isStreaming) return;

    // Create session if none exists
    if (!currentSessionId) {
      createSession(`${mode.charAt(0).toUpperCase() + mode.slice(1)} Chat`);
    }

    const userMessage = inputValue.trim();

    // Add user message
    addMessage({
      role: 'user',
      content: userMessage,
    });

    // Clear input
    setInputValue('');

    // Simulate AI response with demo content
    simulateResponse(userMessage, mode);
  };

  const simulateResponse = (userMessage: string, currentMode: AIMode): void => {
    startStreaming();

    // Determine which demo response to use
    let response = DEMO_RESPONSES[currentMode].default;
    const lowerMessage = userMessage.toLowerCase();

    if (currentMode === 'docs') {
      if (lowerMessage.includes('story') || lowerMessage.includes('stories')) {
        response = DEMO_RESPONSES.docs.story;
      } else if (lowerMessage.includes('condition') || lowerMessage.includes('check')) {
        response = DEMO_RESPONSES.docs.conditions;
      }
    } else if (currentMode === 'config') {
      if (lowerMessage.includes('survey') || lowerMessage.includes('modal')) {
        response = DEMO_RESPONSES.config.survey;
      }
    } else if (currentMode === 'debug') {
      if (lowerMessage.includes('fail') || lowerMessage.includes('not working') || lowerMessage.includes('why')) {
        response = DEMO_RESPONSES.debug.failing;
      }
    }

    // Simulate streaming with word-by-word output
    const words = response.split(' ');
    let index = 0;

    const streamInterval = setInterval(() => {
      if (index < words.length) {
        const chunk = words[index] + (index < words.length - 1 ? ' ' : '');
        appendStreamContent(chunk);
        index++;
      } else {
        clearInterval(streamInterval);
        finishStreaming();
      }
    }, 30);
  };

  const handleQuickAction = (prompt: string): void => {
    setInputValue(prompt);
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>): void => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const handleNewSession = (): void => {
    createSession(`${mode.charAt(0).toUpperCase() + mode.slice(1)} Chat`);
  };

  return (
    <>
      <Separator orientation="vertical" />
      <aside
        className={cn(
          'flex flex-col border-l bg-card transition-all duration-300',
          isExpanded ? 'w-[520px]' : 'w-[360px]',
          className
        )}
      >
        {/* Header */}
        <div className="flex h-14 items-center justify-between border-b px-4">
          <div className="flex items-center gap-2">
            <Bot className="h-5 w-5 text-primary" />
            <h2 className="font-semibold">AI Assistant</h2>
          </div>
          <div className="flex items-center gap-1">
            <Tooltip delayDuration={0}>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handleNewSession}
                  aria-label="New chat"
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>New chat</TooltipContent>
            </Tooltip>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Chat history"
                >
                  <History className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                {sessions.length === 0 ? (
                  <div className="px-2 py-4 text-center text-sm text-muted-foreground">
                    No chat history
                  </div>
                ) : (
                  <>
                    {sessions.slice(0, 5).map((session) => (
                      <DropdownMenuItem
                        key={session.id}
                        onClick={() => selectSession(session.id)}
                        className="flex items-center justify-between"
                      >
                        <span className="truncate">{session.title}</span>
                        <span className="text-xs text-muted-foreground">
                          {session.messages.length} msgs
                        </span>
                      </DropdownMenuItem>
                    ))}
                    {sessions.length > 5 && (
                      <>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem className="text-muted-foreground">
                          +{sessions.length - 5} more
                        </DropdownMenuItem>
                      </>
                    )}
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>

            <Tooltip delayDuration={0}>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setIsExpanded(!isExpanded)}
                  aria-label={isExpanded ? 'Minimize' : 'Maximize'}
                >
                  {isExpanded ? (
                    <Minimize2 className="h-4 w-4" />
                  ) : (
                    <Maximize2 className="h-4 w-4" />
                  )}
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                {isExpanded ? 'Minimize' : 'Maximize'}
              </TooltipContent>
            </Tooltip>

            <Tooltip delayDuration={0}>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => clearMessages()}
                  disabled={messages.length === 0}
                  aria-label="Clear chat"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Clear chat</TooltipContent>
            </Tooltip>

            <Tooltip delayDuration={0}>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setAiPanelOpen(false)}
                  aria-label="Close AI panel"
                >
                  <X className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Close</TooltipContent>
            </Tooltip>
          </div>
        </div>

        {/* Mode Selector */}
        <div className="border-b px-4 py-3">
          <AIModeTabs value={mode} onChange={setMode} />
        </div>

        {/* Context Badge */}
        {(context.siteKey || context.container) && (
          <div className="border-b px-4 py-2">
            <AIContextBadge context={context} />
          </div>
        )}

        {/* Messages */}
        <ScrollArea className="flex-1">
          <div className="divide-y">
            {messages.length === 0 && !isStreaming ? (
              <div className="p-4">
                <div className="flex flex-col items-center justify-center py-6 text-center">
                  <MessageSquare className="h-12 w-12 text-muted-foreground/50 mb-4" />
                  <h3 className="font-medium">
                    {mode === 'docs' && 'Ask about SDK documentation'}
                    {mode === 'config' && 'Generate configurations'}
                    {mode === 'debug' && 'Debug story issues'}
                  </h3>
                  <p className="text-sm text-muted-foreground mt-1 max-w-[250px]">
                    {mode === 'docs' && 'Get answers about stories, conditions, actions, and more.'}
                    {mode === 'config' && 'Describe what you need and I\'ll create the configuration.'}
                    {mode === 'debug' && 'Share failing stories and I\'ll help identify the problem.'}
                  </p>
                </div>

                {/* Quick Actions */}
                <div className="mt-4">
                  <AIQuickActions mode={mode} onSelect={handleQuickAction} />
                </div>
              </div>
            ) : (
              <>
                {messages.map((message) => (
                  <AIChatMessage
                    key={message.id}
                    message={{
                      id: message.id,
                      role: message.role as 'user' | 'assistant',
                      content: message.content,
                      timestamp: message.timestamp,
                      context: message.role === 'user' ? context : undefined,
                    }}
                    onApplyCode={(code) => {
                      console.log('Apply code:', code);
                    }}
                  />
                ))}

                {/* Streaming response */}
                {isStreaming && streamingContent && (
                  <AIChatMessage
                    message={{
                      id: 'streaming',
                      role: 'assistant',
                      content: streamingContent,
                      timestamp: Date.now(),
                    }}
                    isStreaming
                  />
                )}

                {/* Loading indicator */}
                {isStreaming && !streamingContent && (
                  <AITypingIndicator />
                )}
              </>
            )}
            <div ref={messagesEndRef} />
          </div>
        </ScrollArea>

        {/* Input */}
        <div className="border-t p-4">
          <form onSubmit={handleSubmit} className="flex gap-2">
            <div className="relative flex-1">
              <textarea
                ref={inputRef}
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={
                  mode === 'docs'
                    ? 'Ask about SDK documentation...'
                    : mode === 'config'
                    ? 'Describe what you want to create...'
                    : 'Describe the issue you\'re debugging...'
                }
                disabled={isStreaming}
                rows={1}
                className="w-full resize-none rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 min-h-[40px] max-h-[120px]"
                style={{ height: 'auto' }}
              />
            </div>
            <Button
              type="submit"
              size="icon"
              disabled={!inputValue.trim() || isStreaming}
            >
              {isStreaming ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
            </Button>
          </form>
          <p className="text-xs text-muted-foreground mt-2">
            Press Enter to send, Shift+Enter for new line
          </p>
        </div>
      </aside>
    </>
  );
}

// Toggle button for the AI panel (to be used in the header or sidebar)
export function AIPanelToggle(): React.ReactElement {
  const { aiPanelOpen, toggleAiPanel } = useWorkbenchStore();

  return (
    <Tooltip delayDuration={0}>
      <TooltipTrigger asChild>
        <Button
          variant={aiPanelOpen ? 'default' : 'ghost'}
          size="icon"
          onClick={toggleAiPanel}
          aria-label="Toggle AI Assistant"
        >
          <MessageSquare className="h-4 w-4" />
        </Button>
      </TooltipTrigger>
      <TooltipContent>AI Assistant</TooltipContent>
    </Tooltip>
  );
}
