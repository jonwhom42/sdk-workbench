# SDK Workbench - Project Overview

## 🎯 What We're Building

A comprehensive testing, debugging, and configuration tool for the Verint Unified WebSDK that empowers both internal teams and clients.

---

## 📦 Deliverables

### 1. Web Application (Primary)
**Tech Stack**: Next.js 14, React, TypeScript, Tailwind, shadcn/ui, Zustand

**Features**:
- Configuration inspector and editor
- Story debugger with visual flowcharts
- Condition tester and sandbox
- Survey preview modes
- Real-time event stream
- AI-powered assistant (Claude)
- Personal sandbox containers

### 2. Browser Extension
**Tech Stack**: Vite, Chrome Extension Manifest V3

**Features**:
- Floating debug panel on any site
- Quick container switching
- Real-time story evaluation
- SDK state inspection
- One-click open full workbench

### 3. AI Assistants
**Tech Stack**: Anthropic Claude API, RAG

**Three Modes**:
- **Docs Mode**: Answer SDK questions using documentation
- **Config Mode**: Generate stories/configs from natural language
- **Debug Mode**: Analyze and fix failing stories with live context

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        SDK WORKBENCH                             │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│   ┌─────────────┐     ┌─────────────┐     ┌─────────────┐      │
│   │   WEB APP   │     │  EXTENSION  │     │ AI ASSISTANT │      │
│   │  (Next.js)  │     │  (Chrome)   │     │   (Claude)   │      │
│   └──────┬──────┘     └──────┬──────┘     └──────┬──────┘      │
│          │                   │                   │              │
│          └───────────────────┼───────────────────┘              │
│                              │                                   │
│                    ┌─────────▼─────────┐                        │
│                    │    SDK BRIDGE     │                        │
│                    │  (Unified Layer)  │                        │
│                    └─────────┬─────────┘                        │
│                              │                                   │
│          ┌───────────────────┼───────────────────┐              │
│          │                   │                   │              │
│   ┌──────▼──────┐    ┌──────▼──────┐    ┌──────▼──────┐       │
│   │  MOCK API   │    │  REAL API   │    │  LIVE SDK   │       │
│   │ (IndexedDB) │    │(Configurator│    │ (on page)   │       │
│   │             │    │   - Future) │    │             │       │
│   └─────────────┘    └─────────────┘    └─────────────┘       │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## 📁 Project Structure

```
sdk-workbench/
├── packages/
│   ├── types/          # Shared TypeScript types
│   ├── sdk-bridge/     # SDK interaction layer
│   ├── mock-api/       # Local IndexedDB API
│   ├── ai-assistant/   # Claude integration
│   └── ui-components/  # Shared React components
│
├── apps/
│   ├── web/            # Next.js application
│   └── extension/      # Chrome extension
│
├── docs/               # SDK documentation (for RAG)
└── scripts/            # Build and setup scripts
```

---

## 🚀 Development Phases

| Phase | Scope | Duration |
|-------|-------|----------|
| **0** | Project initialization, monorepo setup | 1 day |
| **1** | Core foundation (types, SDK bridge, mock API) | 3-4 days |
| **2** | Web app shell (layout, routing, stores) | 2-3 days |
| **3** | Config management (viewer, editor, diff) | 3-4 days |
| **4** | Story debugging (debugger, evaluator, flow) | 4-5 days |
| **5** | Survey testing (preview, sandbox) | 2-3 days |
| **6** | AI assistant (chat, RAG, tools) | 3-4 days |
| **7** | Browser extension | 3-4 days |
| **8** | Advanced features (visual builder, events) | 4-5 days |
| **9** | Testing and documentation | 2-3 days |

**Total Estimated**: 6-8 weeks

---

## 🔑 Key Concepts

### SDK Terminology
- **Site/SiteKey**: Customer project identifier
- **Container**: Config environment (live, draft, sandbox-*)
- **Story**: Condition-action sequence
- **Step**: Single condition or action in a story
- **Property (CPP)**: Custom data collected from page
- **Pagename**: URL pattern matching rule

### Container Types
| Type | Access | Use Case |
|------|--------|----------|
| `live` | Read-only | Production config |
| `draft` | Read (write w/ permission) | Staging/review |
| `sandbox-{user}` | Full CRUD | Personal experimentation |

### Story Step Categories
1. **Conditions**: checkUrl, checkSelector, checkDevice, checkPageViews, etc.
2. **Actions**: showModalSurvey, showInvite, startRecording, setCookie, etc.
3. **Utilities**: wait, demand, any, all, not

---

## 🔧 Technical Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Framework | Next.js 14 (App Router) | Modern React, great DX |
| Styling | Tailwind + shadcn/ui | Rapid UI development |
| State | Zustand | Simple, performant |
| Storage | IndexedDB (idb) | Large data, offline support |
| Flow Viz | React Flow | Mature, customizable |
| Code Editor | Monaco | VS Code experience |
| AI | Claude API | Best reasoning, tools |
| Monorepo | pnpm + Turborepo | Fast, efficient |

---

## 📊 Success Metrics

| Metric | Target |
|--------|--------|
| Config iteration time | 80% reduction |
| Error detection before deploy | 95% accuracy |
| New user onboarding time | 50% faster |
| Support tickets for config issues | 70% reduction |
| Story creation speed | 5x improvement |

---

## 🗂️ Key Files Reference

| File | Purpose |
|------|---------|
| `SDK_WORKBENCH_CLAUDE_CODE_PROMPTS.md` | All Claude Code prompts for building |
| `SDK_WORKBENCH_API_REQUIREMENTS.md` | API spec for Configurator access |
| `packages/types/src/` | All TypeScript type definitions |
| `packages/sdk-bridge/src/bridge.ts` | Core SDK interaction |
| `packages/mock-api/src/api.ts` | Local API simulation |
| `apps/web/src/store/` | Zustand state stores |
| `docs/sdk-reference/` | SDK docs for AI RAG |

---

## 🚦 Getting Started

### Prerequisites
- Node.js 18+
- pnpm 8+
- Chrome (for extension development)

### Quick Start
```bash
# Clone and install
git clone <repo>
cd sdk-workbench
pnpm install

# Set up environment
cp .env.example .env.local
# Add your Anthropic API key to .env.local

# Start development
pnpm dev
```

### Development Commands
```bash
pnpm dev          # Start all apps in dev mode
pnpm build        # Build all packages and apps
pnpm test         # Run all tests
pnpm lint         # Lint all code
pnpm type-check   # TypeScript check
```

---

## 📝 Notes for Claude Code Usage

1. **Execute prompts sequentially** - Each phase builds on the previous
2. **Read the full prompt** - Context is important for good output
3. **Check dependencies** - Ensure previous phases are complete
4. **Test incrementally** - Verify each phase works before moving on
5. **Reference types** - Always use `@workbench/types` for consistency

### Prompt Execution Tips
- Start each session by reviewing what's been built
- Use `@file` references to include relevant context
- Ask Claude to explain decisions if unclear
- Request tests alongside implementation
- Commit after each successful phase

---

## 🔗 Related Resources

- [Unified WebSDK Documentation](./docs/sdk-reference/)
- [Unified Configurator Docs](internal)
- [Anthropic Claude API](https://docs.anthropic.com)
- [Next.js Documentation](https://nextjs.org/docs)
- [React Flow](https://reactflow.dev)
- [shadcn/ui](https://ui.shadcn.com)
