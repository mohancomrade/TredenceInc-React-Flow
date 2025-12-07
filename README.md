# HR Workflow Designer Module

A React-based visual workflow designer application that allows HR administrators to create, configure, and test internal workflows such as onboarding, leave approval, and document verification processes.

## 🎯 Project Overview

This project is a functional prototype demonstrating deep knowledge of React and React Flow, with a focus on modular architecture, scalable front-end systems, and workflow simulation capabilities. The application provides a drag-and-drop interface for designing workflows with custom node types, configuration forms, and a testing sandbox.

## ✨ Features Implemented

### Core Functionality

- ✅ **Drag-and-Drop Workflow Canvas** - Visual workflow designer using React Flow
- ✅ **Custom Node Types** - Start, Task, Approval, Automated, and End nodes
- ✅ **Node Configuration Forms** - Dynamic forms for each node type with validation
- ✅ **Workflow Testing/Sandbox** - Execute and simulate workflows with execution logs
- ✅ **Connection Validation** - Auto-validation of node connections based on workflow rules
- ✅ **Workflow Persistence** - Save and load workflow configurations via API
- ✅ **Multiple Workflow Support** - Execute multiple independent workflows simultaneously
- ✅ **Unsaved Changes Protection** - Browser warning when refreshing with unsaved changes

### Additional Features

- ✅ **Auto Layout** - Automatic node positioning using Dagre
- ✅ **Export/Import** - JSON-based workflow export and import
- ✅ **Workflow Templates** - Pre-built workflow templates for quick start
- ✅ **Visual Execution Feedback** - Real-time node status indicators during execution
- ✅ **Execution Log** - Detailed step-by-step execution logs with timestamps
- ✅ **Node Toolbar** - Quick actions (Edit, Delete) for each node
- ✅ **Responsive UI** - Modern, clean interface using PrimeReact and Tailwind CSS

## 🏗️ Architecture

### Project Structure

```
src/
├── react-flow/              # Core workflow canvas components
│   ├── components/         # Reusable components
│   │   ├── ExecutionLog.tsx
│   │   ├── TestingPanel.tsx
│   │   └── UnsavedChangesDialog.tsx
│   ├── hooks/              # Custom React hooks
│   │   ├── useFlow.ts
│   │   └── useWorkflowExecution.ts
│   ├── helper/             # Utility functions
│   │   └── connection-validation.helper.ts
│   ├── store/              # State management
│   │   └── flow-canvas.store.ts
│   ├── CustomNode.tsx      # Custom node component
│   ├── CustomNodeToolbar.tsx
│   ├── CustomEdgeHandler.tsx
│   └── FlowCanvas.tsx      # Main canvas component
├── layout/                 # Layout components
│   ├── components/
│   │   ├── Sidebar.tsx
│   │   ├── SidebarCard.tsx
│   │   └── ConfigurationSidebar.tsx
│   └── index.tsx
├── constants/              # Configuration and static data
│   ├── endpoints.ts
│   ├── formconfigurations.ts
│   ├── staticData.ts
│   └── templates.ts
├── schema/                 # Form validation schemas
│   └── form.schema.ts
├── types/                  # TypeScript type definitions
│   ├── execution.types.ts
│   └── sidebar.types.ts
├── hooks/                  # Global hooks
│   └── usePositionData.ts
├── lib/                    # Utility libraries
│   ├── apiClient.ts
│   └── uuid.ts
└── pages/                  # Page components
    └── index.tsx
```

### Design Patterns & Principles

#### 1. **Component Composition**
- Modular, reusable components with clear separation of concerns
- Custom hooks for business logic separation
- Presentational vs. Container component pattern

#### 2. **State Management**
- **Zustand** for global state (selected node, canvas state)
- **React Flow hooks** (`useNodesState`, `useEdgesState`) for canvas state
- Local component state for UI-specific concerns

#### 3. **Form Handling**
- **React Hook Form** for form state management
- **Zod** for schema validation
- Dynamic form generation based on node type
- Type-safe form configurations

#### 4. **API Abstraction**
- Centralized API client (`apiClient.ts`)
- Endpoint constants for maintainability
- Async/await patterns with error handling

#### 5. **Type Safety**
- Comprehensive TypeScript types for nodes, edges, and execution states
- Type-safe form schemas and configurations
- Interface-driven development

## 🚀 Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd TredenceInc-React-Flow
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser and navigate to `http://localhost:5173`

### Build for Production

```bash
npm run build
```

The production build will be in the `dist/` directory.

## 📋 Node Types & Configuration

### Start Node
- **Purpose**: Workflow entry point
- **Configuration Fields**:
  - Title (required)
  - Optional metadata (key-value pairs)
- **Visual**: Green header with play icon

### Task Node
- **Purpose**: Human task assignment
- **Configuration Fields**:
  - Title (required)
  - Description
  - Assignee (string)
  - Due Date (date picker)
  - Optional metadata (key-value pairs)
- **Visual**: Blue header with document icon

### Approval Node
- **Purpose**: Manager/HR approval step
- **Configuration Fields**:
  - Title (required)
  - Approval Role (dropdown: Manager, HRBP, Director)
  - Auto Approve Threshold (number)
- **Visual**: Purple header with checkmark icon

### Automated Step Node
- **Purpose**: System-triggered actions
- **Configuration Fields**:
  - Title (required)
  - Action (from mock API)
  - Action parameters (dynamic based on action)
- **Visual**: Amber header with bolt icon

### End Node
- **Purpose**: Workflow completion
- **Configuration Fields**:
  - End Message (required)
  - Summary Flag (boolean toggle)
- **Visual**: Red header with stop icon

## 🧪 Workflow Testing & Sandbox

### Features

1. **Execution Engine**
   - Traverses workflow graph starting from Start nodes
   - Simulates node execution with configurable delays
   - Handles multiple independent workflows
   - Tracks execution state (pending, running, completed, failed)

2. **Execution Log**
   - Real-time log entries with timestamps
   - Node execution status and duration
   - Error messages and stack traces
   - Color-coded status indicators

3. **Visual Feedback**
   - Nodes highlight during execution
   - Status badges (running, completed, failed)
   - Animated borders for active nodes

4. **Controls**
   - Start: Begin workflow execution
   - Pause/Resume: Control execution flow
   - Stop: Abort execution
   - Reset: Clear logs and reset node states

### Usage

1. Click the **"Sandbox"** button in the top-right toolbar
2. The Testing Panel opens on the right side
3. Click **"Start"** to begin workflow execution
4. Watch real-time execution logs and node status updates
5. Use **Pause**, **Resume**, or **Stop** to control execution

## 🔌 API Integration

### Current Implementation

The application uses a mock API layer with the following endpoints:

- `GET /positions/1` - Fetch workflow data
- `POST /positions` - Create new workflow
- `PUT /positions/1` - Update workflow data

### API Client

Located in `src/lib/apiClient.ts`, uses Axios for HTTP requests with:
- Centralized error handling
- Request/response interceptors
- Type-safe API calls

### Mock API Setup

For a complete mock API setup, you can use:
- **JSON Server**: `npm install -g json-server`
- **MSW (Mock Service Worker)**: For browser-based mocking
- **Local mock functions**: Already implemented in the codebase

## 🎨 UI/UX Features

### Design System

- **PrimeReact**: Component library for consistent UI
- **Tailwind CSS**: Utility-first CSS framework
- **React Hot Toast**: Toast notifications

### User Experience Enhancements

- **Unsaved Changes Warning**: Browser confirmation before refresh
- **Visual Indicators**: Warning banner and button states for unsaved changes
- **Connection Validation**: Real-time feedback on valid/invalid connections
- **Toast Notifications**: Success/error feedback for user actions
- **Responsive Layout**: Works on different screen sizes

## 🔒 Validation & Constraints

### Connection Rules

The application enforces workflow connection rules:

- **Start** → Task
- **Task** → Approval, Automated
- **Approval** → Automated, Task
- **Automated** → Task, Approval, End
- **End** → (no outgoing connections)

Invalid connections are prevented and users receive immediate feedback.

## 📦 Key Dependencies

- **reactflow**: ^11.11.4 - Workflow canvas library
- **react**: ^19.2.0 - React framework
- **primereact**: ^10.9.7 - UI component library
- **react-hook-form**: ^7.68.0 - Form management
- **zod**: ^4.1.13 - Schema validation
- **zustand**: ^5.0.9 - State management
- **dagre**: ^0.8.5 - Graph layout algorithm
- **axios**: ^1.13.2 - HTTP client
- **react-hot-toast**: ^2.6.0 - Toast notifications

## 🎯 Design Decisions

### 1. **React Flow Selection**
- Chosen for its robust node/edge management
- Excellent TypeScript support
- Active community and documentation
- Built-in features (minimap, controls, background)

### 2. **State Management Approach**
- **Zustand** for global state (lightweight, simple API)
- **React Flow hooks** for canvas-specific state
- Local state for component-specific concerns
- Avoided Context API to prevent prop drilling without over-engineering

### 3. **Form Architecture**
- **React Hook Form** for performance and validation
- **Zod** for type-safe schema validation
- Dynamic form generation based on node type
- Reusable form components for consistency

### 4. **Execution Engine**
- Custom hook (`useWorkflowExecution`) for workflow simulation
- Graph traversal algorithm for workflow execution
- State machine pattern for execution states
- Parallel workflow support

### 5. **Component Structure**
- Separation of concerns (canvas, nodes, forms, execution)
- Custom hooks for reusable logic
- Type-safe interfaces throughout
- Modular, testable components

## ✅ Completed vs. Future Enhancements

### ✅ Completed Features

- [x] Drag-and-drop workflow canvas
- [x] All 5 node types (Start, Task, Approval, Automated, End)
- [x] Node configuration forms with validation
- [x] Connection validation
- [x] Workflow testing/sandbox panel
- [x] Execution log display
- [x] Multiple workflow execution
- [x] Export/Import workflows (JSON)
- [x] Auto layout functionality
- [x] Workflow templates
- [x] Unsaved changes protection
- [x] Visual execution feedback
- [x] Node toolbar (Edit, Delete)
- [x] Mock API integration structure

### 🚀 Future Enhancements (With More Time)

- [ ] **Undo/Redo** - Command pattern for action history
- [ ] **Node Version History** - Track node configuration changes
- [ ] **Advanced Validation** - Visual error indicators on nodes
- [ ] **Workflow Analytics** - Execution statistics and metrics
- [ ] **Collaborative Editing** - Real-time multi-user support
- [ ] **Workflow Versioning** - Save multiple versions of workflows
- [ ] **Conditional Branching** - Support for conditional logic in workflows
- [ ] **Sub-workflows** - Nested workflow support
- [ ] **Node Templates Library** - Reusable node configurations
- [ ] **Export Formats** - PDF, PNG export of workflows
- [ ] **Keyboard Shortcuts** - Power user features
- [ ] **Dark Mode** - Theme switching
- [ ] **Accessibility** - ARIA labels, keyboard navigation
- [ ] **Unit Tests** - Comprehensive test coverage
- [ ] **E2E Tests** - Playwright/Cypress tests

## 🧩 Extensibility

The architecture is designed for easy extension:

### Adding New Node Types

1. Add node type to `src/types/sidebar.types.ts`
2. Add node configuration to `src/constants/staticData.ts`
3. Add form configuration to `src/constants/formconfigurations.ts`
4. Add validation schema to `src/schema/form.schema.ts`
5. Update connection validation rules in `src/react-flow/helper/connection-validation.helper.ts`

### Adding New Form Fields

1. Add field configuration to form configuration array
2. Add field renderer in `ConfigurationSidebar.tsx`
3. Add validation rule to Zod schema
4. Update TypeScript types

### Extending Execution Engine

1. Modify `useWorkflowExecution.ts` hook
2. Add new execution states to `execution.types.ts`
3. Update node simulation logic
4. Add new log entry types

## 🐛 Known Limitations

1. **Browser Refresh Warning**: Uses native browser dialog (limited customization)
2. **Execution Simulation**: Currently uses delays, not real API calls
3. **No Authentication**: As per requirements, no auth implemented
4. **No Backend Persistence**: Uses mock API structure
5. **Single User**: No collaborative features

## 📝 Assumptions

1. **Workflow Structure**: Linear workflows with single start node per workflow
2. **Node Connections**: One-to-one or one-to-many connections
3. **Execution**: Sequential execution within a workflow path
4. **Data Format**: JSON-based workflow serialization
5. **Browser Support**: Modern browsers (Chrome, Firefox, Safari, Edge)

## 🤝 Contributing

This is a case study project. For questions or feedback, please contact the project maintainer.

## 📄 License

This project is created as part of a technical assessment.

## 👤 Author

**mknamakkal05@gmail.com**

---

## 🎓 Learning Resources

- [React Flow Documentation](https://reactflow.dev/)
- [React Hook Form](https://react-hook-form.com/)
- [Zod Validation](https://zod.dev/)
- [PrimeReact Components](https://primereact.org/)

---

**Note**: This project was completed as a technical assessment demonstrating React and React Flow proficiency, architectural thinking, and ability to deliver working solutions within time constraints.
