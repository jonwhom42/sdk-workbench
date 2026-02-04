# Claude Code Setup & Configuration Guide

> **Purpose**: Optimize Claude Code settings before starting the SDK Workbench project for maximum effectiveness.

---

## Table of Contents

1. [CLAUDE.md Project Context File](#1-claudemd-project-context-file)
2. [Claude Code Settings](#2-claude-code-settings)
3. [MCP Servers Configuration](#3-mcp-servers-configuration)
4. [VS Code Optimization](#4-vs-code-optimization)
5. [Pre-Project Checklist](#5-pre-project-checklist)
6. [Prompt Engineering Best Practices](#6-prompt-engineering-best-practices)
7. [Session Management](#7-session-management)

---

## 1. CLAUDE.md Project Context File

**This is the most important configuration.** Create a `CLAUDE.md` file in your project root that Claude Code reads automatically for context.

### Create: `sdk-workbench/CLAUDE.md`

```markdown
# SDK Workbench - Claude Code Context

## Project Overview
SDK Workbench is a testing, debugging, and configuration tool for the Verint Unified WebSDK. This monorepo contains a Next.js web application, Chrome extension, and shared packages.

## Tech Stack
- **Monorepo**: pnpm workspaces + Turborepo
- **Web App**: Next.js 14 (App Router), React 18, TypeScript 5.3+
- **Styling**: Tailwind CSS 3.4+ with shadcn/ui components
- **State**: Zustand with persist middleware
- **Storage**: IndexedDB via `idb` library
- **Visualization**: React Flow for flowcharts, Monaco Editor for code
- **AI**: Anthropic Claude API (claude-sonnet-4-20250514)
- **Extension**: Vite + Chrome Manifest V3
- **Testing**: Vitest, React Testing Library, Playwright

## Project Structure
```
sdk-workbench/
├── packages/
│   ├── types/           # @workbench/types - Shared TypeScript types
│   ├── sdk-bridge/      # @workbench/sdk-bridge - SDK interaction layer
│   ├── mock-api/        # @workbench/mock-api - IndexedDB mock API
│   ├── ai-assistant/    # @workbench/ai-assistant - Claude integration
│   └── ui-components/   # @workbench/ui - Shared React components
├── apps/
│   ├── web/             # Next.js web application
│   └── extension/       # Chrome browser extension
├── docs/                # SDK documentation for RAG
└── scripts/             # Build and utility scripts
```

## Coding Standards

### TypeScript
- Strict mode enabled (`strict: true`)
- No `any` types - use `unknown` with type guards
- Prefer interfaces over types for object shapes
- Use discriminated unions for variant types
- Export types from `@workbench/types` package

### React
- Functional components only
- Use hooks for all state and effects
- Prefer composition over prop drilling
- Use React.memo() for expensive components
- Custom hooks for reusable logic (prefix with `use`)

### File Naming
- Components: PascalCase (`StoryEditor.tsx`)
- Hooks: camelCase with `use` prefix (`useConfig.ts`)
- Utilities: camelCase (`formatDate.ts`)
- Types: PascalCase (`story.types.ts`)
- Tests: Same name with `.test.ts(x)` suffix

### Import Order
1. React and Next.js
2. External libraries
3. Internal packages (`@workbench/*`)
4. Relative imports (components, hooks, utils)
5. Types (with `type` keyword)
6. Styles

### Component Structure
```typescript
// 1. Imports
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import type { Story } from '@workbench/types';

// 2. Types (if not imported)
interface Props {
  story: Story;
  onSave: (story: Story) => void;
}

// 3. Component
export function StoryEditor({ story, onSave }: Props) {
  // Hooks first
  const [name, setName] = useState(story.name);
  
  // Derived state
  const isValid = name.length > 0;
  
  // Handlers
  const handleSave = () => {
    onSave({ ...story, name });
  };
  
  // Render
  return (
    <div>
      {/* JSX */}
    </div>
  );
}
```

## Key Patterns

### Zustand Store Pattern
```typescript
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface StoreState {
  // State
  value: string;
  // Actions
  setValue: (value: string) => void;
}

export const useStore = create<StoreState>()(
  persist(
    (set) => ({
      value: '',
      setValue: (value) => set({ value }),
    }),
    { name: 'store-key' }
  )
);
```

### API Hook Pattern
```typescript
import { useQuery, useMutation } from '@tanstack/react-query';

export function useStories(siteKey: string) {
  const query = useQuery({
    queryKey: ['stories', siteKey],
    queryFn: () => api.getStories(siteKey),
  });
  
  const createMutation = useMutation({
    mutationFn: (story: Story) => api.createStory(siteKey, story),
    onSuccess: () => query.refetch(),
  });
  
  return {
    stories: query.data ?? [],
    isLoading: query.isLoading,
    error: query.error,
    createStory: createMutation.mutate,
  };
}
```

### Error Handling
- Use try/catch for async operations
- Return `{ success, data, error }` from API functions
- Display user-friendly error messages
- Log detailed errors to console in development

## SDK-Specific Context

### SDK Terminology
- **SiteKey**: Unique identifier for a customer site
- **Container**: Configuration environment (live, draft, sandbox-*)
- **Story**: Sequence of conditions and actions (rules)
- **Step**: Single condition or action in a story
- **CPP (Custom Page Property)**: User-defined data from the page
- **Pagename**: URL pattern matching rule

### Story Step Types
**Conditions**: checkUrl, checkSelector, checkDevice, checkBrowser, checkPageViews, checkPageTime, checkProperty, checkCookie, samplingRate, surveyShown, checkDate, checkTime

**Actions**: showModalSurvey, showInvite, embedSurvey, showBadge, startSessionRecording, setCookie, setProperty, triggerEvent, executeCode

**Utilities**: wait, demand, any, all, not

### Comparators
- String: is, isNot, contains, containsNot, startsWith, endsWith, regexp
- Numeric: is, isNot, greater, less, greaterOrEqual, lessOrEqual, between
- Existence: exist, notExist
- Collection: in, notIn

## Commands

### Development
```bash
pnpm dev              # Start all apps
pnpm dev:web          # Start web app only
pnpm dev:extension    # Start extension build watch
```

### Building
```bash
pnpm build            # Build all packages and apps
pnpm build:packages   # Build packages only
pnpm build:web        # Build web app only
```

### Testing
```bash
pnpm test             # Run all tests
pnpm test:unit        # Unit tests only
pnpm test:e2e         # E2E tests only
pnpm test:coverage    # With coverage report
```

### Utilities
```bash
pnpm lint             # Lint all code
pnpm type-check       # TypeScript check
pnpm clean            # Clean all builds
```

## Important Files
- `/packages/types/src/` - All type definitions
- `/packages/sdk-bridge/src/bridge.ts` - SDK interaction
- `/packages/mock-api/src/api.ts` - Mock API
- `/apps/web/src/store/` - Zustand stores
- `/docs/sdk-reference/` - SDK docs for AI RAG

## Things to Avoid
- Don't use `any` type
- Don't use class components
- Don't mutate state directly
- Don't use `var` keyword
- Don't hardcode API URLs (use env vars)
- Don't skip error handling
- Don't create files outside the project structure

## When Creating New Files
1. Add to appropriate package/app directory
2. Export from package index.ts
3. Use established patterns
4. Include TypeScript types
5. Add JSDoc comments for exports
```

---

## 2. Claude Code Settings

Access via **Command Palette** → "Claude: Open Settings" or directly in VS Code settings.

### Recommended Settings

```json
{
  // Claude Code specific settings
  "claude.model": "claude-sonnet-4-20250514",
  "claude.maxTokens": 8192,
  "claude.temperature": 0,
  
  // Context settings
  "claude.includeWorkspaceFiles": true,
  "claude.maxContextFiles": 50,
  "claude.excludePatterns": [
    "**/node_modules/**",
    "**/dist/**",
    "**/.next/**",
    "**/coverage/**",
    "**/*.lock",
    "**/*.log"
  ],
  
  // Behavior settings
  "claude.autoApproveEdits": false,
  "claude.showDiff": true,
  "claude.streamResponse": true
}
```

### VS Code Settings for Claude Code

Add to your `.vscode/settings.json`:

```json
{
  // Editor settings that help Claude Code
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": "explicit",
    "source.organizeImports": "explicit"
  },
  
  // TypeScript settings
  "typescript.preferences.importModuleSpecifier": "relative",
  "typescript.suggest.autoImports": true,
  "typescript.updateImportsOnFileMove.enabled": "always",
  
  // File associations
  "files.associations": {
    "*.css": "tailwindcss"
  },
  
  // Search exclusions (helps Claude Code focus)
  "search.exclude": {
    "**/node_modules": true,
    "**/dist": true,
    "**/.next": true,
    "**/coverage": true,
    "**/.turbo": true,
    "**/pnpm-lock.yaml": true
  },
  
  // Tailwind CSS IntelliSense
  "tailwindCSS.experimental.classRegex": [
    ["cva\\(([^)]*)\\)", "[\"'`]([^\"'`]*).*?[\"'`]"],
    ["cn\\(([^)]*)\\)", "[\"'`]([^\"'`]*).*?[\"'`]"]
  ]
}
```

---

## 3. MCP Servers Configuration

MCP (Model Context Protocol) servers extend Claude Code's capabilities. Configure in Claude Code settings.

### Recommended MCP Servers for This Project

#### 1. Filesystem MCP (Usually built-in)
Already included - allows file operations.

#### 2. GitHub MCP (If using GitHub)
```json
{
  "mcpServers": {
    "github": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-github"],
      "env": {
        "GITHUB_TOKEN": "${GITHUB_TOKEN}"
      }
    }
  }
}
```

#### 3. Memory MCP (For persistent context)
```json
{
  "mcpServers": {
    "memory": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-memory"]
    }
  }
}
```

#### 4. Postgres/SQLite MCP (If using database)
```json
{
  "mcpServers": {
    "sqlite": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-sqlite", "path/to/db.sqlite"]
    }
  }
}
```

### Configure MCP in Claude Code

1. Open Claude Code settings
2. Find "MCP Servers" section
3. Add server configurations
4. Restart Claude Code

---

## 4. VS Code Optimization

### Recommended Extensions

Install these extensions for best experience:

```json
// .vscode/extensions.json
{
  "recommendations": [
    // Claude Code
    "anthropic.claude-code",
    
    // Essential
    "dbaeumer.vscode-eslint",
    "esbenp.prettier-vscode",
    "bradlc.vscode-tailwindcss",
    
    // TypeScript
    "ms-vscode.vscode-typescript-next",
    
    // React
    "dsznajder.es7-react-js-snippets",
    "styled-components.vscode-styled-components",
    
    // Monorepo
    "mrmckeb.vscode-turbo-console-log",
    
    // Git
    "eamodio.gitlens",
    "mhutchie.git-graph",
    
    // Utilities
    "christian-kohler.path-intellisense",
    "formulahendry.auto-rename-tag",
    "naumovs.color-highlight",
    
    // Testing
    "vitest.explorer",
    
    // Optional but helpful
    "yoavbls.pretty-ts-errors",
    "aaron-bond.better-comments"
  ]
}
```

### Workspace Configuration

Create `.vscode/sdk-workbench.code-workspace`:

```json
{
  "folders": [
    {
      "name": "📦 Root",
      "path": "."
    },
    {
      "name": "🌐 Web App",
      "path": "apps/web"
    },
    {
      "name": "🧩 Extension",
      "path": "apps/extension"
    },
    {
      "name": "📘 Types",
      "path": "packages/types"
    },
    {
      "name": "🔌 SDK Bridge",
      "path": "packages/sdk-bridge"
    },
    {
      "name": "🗄️ Mock API",
      "path": "packages/mock-api"
    },
    {
      "name": "🤖 AI Assistant",
      "path": "packages/ai-assistant"
    },
    {
      "name": "🎨 UI Components",
      "path": "packages/ui-components"
    }
  ],
  "settings": {
    "files.exclude": {
      "**/node_modules": true,
      "**/.turbo": true
    }
  }
}
```

---

## 5. Pre-Project Checklist

Run through this checklist before starting development:

### Environment Setup
- [ ] Node.js 18+ installed (`node --version`)
- [ ] pnpm 8+ installed (`pnpm --version`)
- [ ] VS Code updated to latest
- [ ] Claude Code extension installed and authenticated
- [ ] Git configured with SSH keys

### Project Preparation
- [ ] Create empty project directory
- [ ] Initialize git repository
- [ ] Create CLAUDE.md file (copy from above)
- [ ] Create .vscode folder with settings
- [ ] Create .env.example template

### Claude Code Configuration
- [ ] Open Claude Code settings
- [ ] Set preferred model (claude-sonnet-4-20250514 recommended for coding)
- [ ] Configure exclude patterns
- [ ] Set up any MCP servers needed
- [ ] Test Claude Code is working

### Reference Materials Ready
- [ ] SDK documentation files accessible
- [ ] API requirements document available
- [ ] Design mockups/wireframes (if any)
- [ ] This prompts document open

### Environment Variables Template

Create `.env.example`:
```bash
# AI Assistant
ANTHROPIC_API_KEY=your_api_key_here

# Development
NODE_ENV=development
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Feature Flags
NEXT_PUBLIC_ENABLE_AI=true
NEXT_PUBLIC_ENABLE_EXTENSION=true

# API (Future - when Configurator API is available)
# CONFIGURATOR_API_URL=https://api.configurator.verint.com
# CONFIGURATOR_CLIENT_ID=your_client_id
# CONFIGURATOR_CLIENT_SECRET=your_client_secret
```

---

## 6. Prompt Engineering Best Practices

### Structure Your Prompts

#### Start with Context
```
I'm working on the SDK Workbench project. We're in Phase 2 building the 
Next.js application shell.

Current state:
- packages/types is complete with all TypeScript types
- packages/sdk-bridge is complete
- packages/mock-api is complete

Now I need to create the Zustand stores.
```

#### Be Specific About Requirements
```
Create the workbenchStore in apps/web/src/store/workbenchStore.ts with:

1. State:
   - currentSiteKey: string | null
   - currentContainer: string (default: 'live')
   - sites: Site[] (from @workbench/types)
   - sdkConnected: boolean
   
2. Actions:
   - setSiteKey(siteKey: string)
   - setContainer(container: string)
   - loadSites() - async, fetches from mock API

3. Persistence:
   - Persist currentSiteKey and currentContainer to localStorage

4. Use the established patterns from CLAUDE.md
```

#### Request Incremental Implementation
```
Let's implement this in stages:

1. First, create the store with state and basic actions
2. Then, add the async loadSites action
3. Finally, add persistence middleware

Start with stage 1.
```

### Use File References

```
@file:packages/types/src/sdk.types.ts
@file:packages/types/src/api.types.ts

Using these types, create the SDK Bridge class...
```

### Ask for Explanations When Needed

```
Before implementing, explain your approach for:
1. How you'll handle the IndexedDB connection lifecycle
2. How you'll structure the mock data seeding
3. Any potential issues you foresee

Then proceed with implementation.
```

### Request Tests Alongside Code

```
Create the StoryEditor component with:
- Component implementation
- Unit tests using React Testing Library
- Storybook story (if applicable)
```

---

## 7. Session Management

### Starting a New Session

1. **Refresh context**: Start with a summary of current state
```
Project: SDK Workbench
Current phase: Phase 3 - Configuration Management
Completed: Types, SDK Bridge, Mock API, App shell, Stores
Next task: Build ConfigViewer component
```

2. **Reference key files**: Point Claude to relevant existing code
```
Reference these existing implementations:
@file:packages/types/src/config.types.ts
@file:apps/web/src/store/configStore.ts
@file:apps/web/src/components/shared/JsonTree.tsx
```

3. **State the goal clearly**: One clear objective per session
```
In this session, we'll create the ConfigViewer component that displays 
SDK configurations with both raw JSON and structured views.
```

### Handling Long Tasks

For complex prompts that may exceed context:

1. **Break into subtasks**
```
The StoryEditor is complex. Let's build it in parts:

Part 1: Basic component structure and state
Part 2: Steps list with drag-and-drop
Part 3: Step editing forms
Part 4: Validation and save functionality

Start with Part 1.
```

2. **Save checkpoints**
```
Before we continue, let's commit what we have:
- StoryEditor.tsx - basic structure
- StoryStep.tsx - step component
- useStoryEditor.ts - custom hook

Now continue with Part 3...
```

3. **Summarize progress**
```
Progress so far:
✅ Part 1: Basic structure
✅ Part 2: Drag-and-drop
🔄 Part 3: Step editing (in progress)
⏳ Part 4: Validation

Continue with step editing forms...
```

### When Things Go Wrong

1. **Isolate the issue**
```
The build is failing with this error:
[paste error]

The relevant files are:
@file:path/to/file.ts

Please diagnose and fix.
```

2. **Request rollback if needed**
```
The last change broke the application. Please:
1. Explain what went wrong
2. Revert to the previous working state
3. Propose an alternative approach
```

3. **Ask for verification**
```
Before proceeding, verify:
1. All imports are correct
2. Types match the definitions in @workbench/types
3. The pattern matches our established conventions
```

---

## Quick Reference Card

### Claude Code Keyboard Shortcuts
| Shortcut | Action |
|----------|--------|
| `Cmd/Ctrl + Shift + P` | Command Palette |
| `Cmd/Ctrl + L` | Open Claude Code chat |
| `Cmd/Ctrl + I` | Inline edit with Claude |
| `Cmd/Ctrl + K` | Quick actions |

### Useful Commands
| Command | Description |
|---------|-------------|
| `Claude: New Chat` | Start fresh conversation |
| `Claude: Add to Context` | Add file to chat context |
| `Claude: Explain Selection` | Explain highlighted code |
| `Claude: Generate Tests` | Generate tests for file |

### Context Tokens Budget
| Model | Context | Recommended Use |
|-------|---------|-----------------|
| Claude Sonnet | 200K | General development |
| Claude Opus | 200K | Complex architecture |

### File Size Guidelines for Context
- Include: Source files, types, configs < 500 lines
- Summarize: Large files > 500 lines
- Exclude: Generated files, lock files, node_modules

---

## Starting Command

When you're ready to begin, use this prompt to start Phase 0:

```
I'm starting the SDK Workbench project. I have:
- CLAUDE.md configured in the project root
- VS Code extensions installed
- Environment ready

Let's begin with Phase 0: Project Initialization from the 
SDK_WORKBENCH_CLAUDE_CODE_PROMPTS.md document.

First, read the Phase 0.1 prompt and create the complete project 
structure with all configuration files.
```

Good luck with your project! 🚀
