# MPM/PERT Project Scheduling Application

## Overview

This is a web application for modeling, solving, and visualizing project scheduling problems using MPM (Metra Potential Method) and PERT (Program Evaluation and Review Technique) methodologies. The application allows users to input project tasks with durations and dependencies, automatically calculates scheduling metrics (early/late start and finish times, total float), identifies the critical path, and generates interactive graph visualizations.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight client-side routing)
- **State Management**: React Query (TanStack Query) for server state, React useState for local state
- **Styling**: Tailwind CSS with CSS variables for theming (light/dark mode support)
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Graph Visualization**: D3.js for rendering MPM and PERT graphs, with Dagre for automatic graph layout

### Backend Architecture
- **Runtime**: Node.js with Express
- **Language**: TypeScript (ESM modules)
- **Build Tool**: Vite for frontend, esbuild for server bundling
- **Development**: Hot module replacement via Vite middleware

### Project Structure
```
├── client/src/          # React frontend
│   ├── components/      # UI components (graphs, tables, forms)
│   ├── lib/            # Utilities, algorithms, types
│   ├── pages/          # Route pages
│   └── hooks/          # Custom React hooks
├── server/             # Express backend
├── shared/             # Shared types and schemas
└── migrations/         # Database migrations (Drizzle)
```

### Core Algorithm Design
- **Validation**: Cycle detection, orphan task detection, predecessor validation
- **MPM Calculation**: Forward pass (ES/EF), backward pass (LS/LF), float calculation
- **PERT Calculation**: Event-based graph construction with fictive arc handling
- **Critical Path**: Tasks/events where total float equals zero

### Design Patterns
- Component-based architecture with separation of concerns
- Custom hooks for reusable logic (toast notifications, mobile detection)
- Type-safe data flow using TypeScript interfaces
- Algorithm functions isolated in dedicated module for testability

## External Dependencies

### Database
- **PostgreSQL**: Primary database (configured via DATABASE_URL environment variable)
- **Drizzle ORM**: Type-safe database queries and schema management
- **drizzle-kit**: Database migration tooling

### UI Libraries
- **Radix UI**: Accessible, unstyled UI primitives (dialogs, dropdowns, tabs, etc.)
- **shadcn/ui**: Pre-built component designs using Radix
- **Lucide React**: Icon library

### Visualization
- **D3.js**: Data-driven DOM manipulation for graph rendering
- **Dagre**: Directed graph layout algorithm for node positioning

### Build & Development
- **Vite**: Frontend build tool with HMR
- **esbuild**: Fast server-side bundling
- **tsx**: TypeScript execution for development

### Form & Validation
- **Zod**: Schema validation
- **React Hook Form**: Form state management
- **drizzle-zod**: Zod schema generation from Drizzle schemas