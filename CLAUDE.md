# SDK Workbench - Project Context for Claude Code

> Drop this file in your project root as `CLAUDE.md`. Claude Code reads it automatically.

## Project Overview

SDK Workbench is a testing, debugging, and configuration tool for the Verint Unified WebSDK. This monorepo contains a Next.js web application, Chrome extension, and shared packages.

## Tech Stack

| Layer | Technology |
|-------|------------|
| Monorepo | pnpm workspaces + Turborepo |
| Web App | Next.js 14 (App Router), React 18, TypeScript 5.3+ |
| Styling | Tailwind CSS 3.4+ with shadcn/ui |
| State | Zustand with persist/devtools middleware |
| Async State | TanStack Query (React Query) v5 |
| Storage | IndexedDB via `idb` library |
| Visualization | React Flow (flowcharts), Monaco Editor (code) |
| AI | Anthropic Claude API |
| Extension | Vite + Chrome Manifest V3 |
| Testing | Vitest, React Testing Library, Playwright |

## Project Structure

```
sdk-workbench/
├── packages/
│   ├── types/           # @workbench/types - Shared TypeScript definitions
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

## Package Dependencies

```
@workbench/types         → (no internal deps)
@workbench/sdk-bridge    → @workbench/types
@workbench/mock-api      → @workbench/types
@workbench/ai-assistant  → @workbench/types
@workbench/ui            → @workbench/types

apps/web                 → all packages
apps/extension           → @workbench/types, @workbench/sdk-bridge
```

## Coding Standards

### TypeScript Rules
- `strict: true` in all tsconfigs
- Never use `any` - use `unknown` with type guards
- Prefer `interface` over `type` for object shapes
- Use discriminated unions for variants
- All exports must have explicit types
- Import types with `type` keyword: `import type { X } from '...'`

### React Patterns
- Functional components only (no classes)
- Custom hooks prefix: `use` (e.g., `useConfig`, `useStories`)
- Memoize expensive components with `React.memo()`
- Use composition over prop drilling
- Colocation: keep related files together

### File Naming
```
Components:    PascalCase.tsx     (StoryEditor.tsx)
Hooks:         camelCase.ts       (useConfig.ts)
Utilities:     camelCase.ts       (formatDate.ts)
Types:         *.types.ts         (story.types.ts)
Tests:         *.test.ts(x)       (StoryEditor.test.tsx)
Stores:        *Store.ts          (configStore.ts)
```

### Import Order
```typescript
// 1. React/Next.js
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

// 2. External libraries
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';

// 3. Internal packages
import { sdkBridge } from '@workbench/sdk-bridge';
import { Button } from '@workbench/ui';

// 4. Relative imports
import { StoryCard } from './StoryCard';
import { useStoryDebugger } from '../hooks/useStoryDebugger';

// 5. Types (always last, with type keyword)
import type { Story, StoryStep } from '@workbench/types';
```

### Component Template
```typescript
'use client'; // Only if needed (uses hooks, browser APIs)

import { useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import type { Story } from '@workbench/types';

interface StoryEditorProps {
  story: Story;
  onSave: (story: Story) => void;
  onCancel: () => void;
}

export function StoryEditor({ story, onSave, onCancel }: StoryEditorProps) {
  // 1. Hooks
  const [name, setName] = useState(story.name);
  const [steps, setSteps] = useState(story.steps);
  
  // 2. Derived state
  const isValid = name.trim().length > 0 && steps.length > 0;
  const hasChanges = name !== story.name || steps !== story.steps;
  
  // 3. Callbacks
  const handleSave = useCallback(() => {
    if (!isValid) return;
    onSave({ ...story, name, steps });
  }, [story, name, steps, isValid, onSave]);
  
  // 4. Render
  return (
    <div className="space-y-4">
      {/* Component JSX */}
    </div>
  );
}
```

### Zustand Store Template
```typescript
import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import type { Story } from '@workbench/types';

interface ConfigState {
  // State
  stories: Story[];
  selectedStoryId: string | null;
  
  // Actions
  setStories: (stories: Story[]) => void;
  selectStory: (id: string | null) => void;
  addStory: (story: Story) => void;
  updateStory: (id: string, updates: Partial<Story>) => void;
  deleteStory: (id: string) => void;
}

export const useConfigStore = create<ConfigState>()(
  devtools(
    persist(
      immer((set) => ({
        // Initial state
        stories: [],
        selectedStoryId: null,
        
        // Actions
        setStories: (stories) => set({ stories }),
        
        selectStory: (id) => set({ selectedStoryId: id }),
        
        addStory: (story) => set((state) => {
          state.stories.push(story);
        }),
        
        updateStory: (id, updates) => set((state) => {
          const index = state.stories.findIndex((s) => s.id === id);
          if (index !== -1) {
            state.stories[index] = { ...state.stories[index], ...updates };
          }
        }),
        
        deleteStory: (id) => set((state) => {
          state.stories = state.stories.filter((s) => s.id !== id);
        }),
      })),
      { name: 'config-store' }
    ),
    { name: 'ConfigStore' }
  )
);
```

### API/Hook Pattern
```typescript
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { mockAPI } from '@workbench/mock-api';
import type { Story } from '@workbench/types';

export function useStories(siteKey: string, container: string) {
  const queryClient = useQueryClient();
  
  const storiesQuery = useQuery({
    queryKey: ['stories', siteKey, container],
    queryFn: () => mockAPI.listStories(siteKey, container),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
  
  const createStoryMutation = useMutation({
    mutationFn: (story: Omit<Story, 'id'>) => 
      mockAPI.createStory(siteKey, container, story),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['stories', siteKey, container] });
    },
  });
  
  return {
    stories: storiesQuery.data?.data ?? [],
    isLoading: storiesQuery.isLoading,
    error: storiesQuery.error,
    createStory: createStoryMutation.mutate,
    isCreating: createStoryMutation.isPending,
  };
}
```

## SDK Domain Knowledge

### Core Concepts
| Term | Description |
|------|-------------|
| SiteKey | Unique identifier for a customer's SDK configuration |
| Container | Environment: `live`, `draft`, or `sandbox-{userId}` |
| Story | Sequence of condition and action steps |
| Step | Single condition or action in a story |
| CPP | Custom Page Property - user-defined data from the page |
| Pagename | URL pattern matching rule |

### Story Step Types

**Conditions** (evaluate to true/false):
- `checkUrl` - URL matching
- `checkSelector` - DOM element presence/visibility
- `checkDevice` - Device type (desktop/tablet/mobile)
- `checkBrowser` - Browser detection
- `checkPageViews` - Page view count
- `checkPageTime` - Time on page
- `checkProperty` - CPP value check
- `checkCookie` - Cookie value check
- `samplingRate` - Random percentage
- `surveyShown` - Previous survey display check
- `checkDate` - Date range check
- `checkTime` - Time of day check

**Actions** (execute behavior):
- `showModalSurvey` - Display modal survey
- `showInvite` - Display survey invitation
- `embedSurvey` - Embed survey in page
- `showBadge` - Show persistent button
- `startSessionRecording` - Begin recording
- `setCookie` - Set cookie value
- `setProperty` - Set CPP value
- `triggerEvent` - Fire custom event
- `executeCode` - Run custom JavaScript

**Utilities** (flow control):
- `wait` - Delay execution
- `demand` - Wait for event
- `any` - OR logic wrapper
- `all` - AND logic wrapper
- `not` - Negate condition

### Comparators

**String comparators**: `is`, `isNot`, `contains`, `containsNot`, `startsWith`, `endsWith`, `regexp`

**Numeric comparators**: `is`, `isNot`, `greater`, `less`, `greaterOrEqual`, `lessOrEqual`, `between`

**Other**: `exist`, `notExist`, `in`, `notIn`

## Commands

```bash
# Development
pnpm dev              # Start all apps in dev mode
pnpm dev:web          # Start web app only
pnpm dev:ext          # Start extension build watch

# Building
pnpm build            # Build all
pnpm build:packages   # Build packages only

# Testing
pnpm test             # Run all tests
pnpm test:unit        # Unit tests
pnpm test:e2e         # E2E tests

# Quality
pnpm lint             # ESLint
pnpm type-check       # TypeScript
pnpm format           # Prettier
```

## Key Files

| File | Purpose |
|------|---------|
| `packages/types/src/index.ts` | All type exports |
| `packages/sdk-bridge/src/bridge.ts` | SDK interaction |
| `packages/mock-api/src/api.ts` | Mock API class |
| `apps/web/src/store/*.ts` | Zustand stores |
| `apps/web/src/app/layout.tsx` | Root layout |

## Avoid These

❌ Using `any` type  
❌ Class components  
❌ Direct state mutation  
❌ `var` keyword  
❌ Hardcoded URLs (use env vars)  
❌ Missing error handling  
❌ Skipping TypeScript types  
❌ Ignoring accessibility  
❌ Files outside project structure  
❌ Console.log in production code  

## Prefer These

✅ Explicit TypeScript types  
✅ Functional components + hooks  
✅ Immutable state updates  
✅ `const` and `let`  
✅ Environment variables  
✅ try/catch + error boundaries  
✅ Full type coverage  
✅ ARIA labels + semantic HTML  
✅ Established project structure  
✅ Proper logging utilities  
