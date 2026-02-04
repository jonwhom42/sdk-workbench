# SDK Workbench

A comprehensive testing, debugging, and configuration tool for the Verint Unified WebSDK.

## Features

- **Configuration Inspector**: View and debug SDK configurations
- **Story Debugger**: Test condition/action sequences in real-time
- **Survey Preview**: Preview surveys before deployment
- **AI Assistant**: Get help with SDK usage powered by Claude
- **Personal Sandbox**: Create and test personal configurations
- **Browser Extension**: Quick debugging tools on any site

## Tech Stack

- **Monorepo**: pnpm workspaces + Turborepo
- **Web App**: Next.js 14 (App Router), React 18, TypeScript 5.3+
- **Styling**: Tailwind CSS 3.4+ with shadcn/ui
- **State**: Zustand with persist/devtools middleware
- **Storage**: IndexedDB via `idb` library
- **AI**: Anthropic Claude API
- **Extension**: Vite + Chrome Manifest V3

## Prerequisites

- Node.js 18+
- pnpm 8+
- Chrome (for extension development)

## Getting Started

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd sdk-workbench

# Install dependencies
pnpm install

# Set up environment variables
cp .env.example .env.local
# Edit .env.local with your Anthropic API key
```

### Development

```bash
# Start all apps in dev mode
pnpm dev

# Start web app only
pnpm dev:web

# Start extension build watch
pnpm dev:ext
```

### Building

```bash
# Build all packages and apps
pnpm build

# Build packages only
pnpm build:packages
```

### Testing

```bash
# Run all tests
pnpm test

# Run unit tests
pnpm test:unit

# Run E2E tests
pnpm test:e2e
```

### Code Quality

```bash
# Lint code
pnpm lint

# Type check
pnpm type-check

# Format code
pnpm format
```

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
├── docs/                # SDK documentation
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

## License

Private - All Rights Reserved
