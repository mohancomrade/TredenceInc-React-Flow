import type { NodeItem, NodeTypes } from "../types/sidebar.types";

export const nodeItems: NodeItem[] = [
  {
    type: 'start',
    label: 'Start',
    description: 'Workflow entry point',
    icon: 'pi pi-play',
    bgColor: 'bg-emerald-500/10',
    iconColor: 'text-emerald-500',
    handlerTypes: ['source'],
    style: {
      headerBg: "#10b981", // emerald-500
      borderColor: "#10b981",
      ringColor: "#a7f3d0", // emerald-200
      handleColor: "#10b981",
      editTextColor: "#059669", // emerald-600
    }
  },
  {
    type: 'task',
    label: 'Task',
    description: 'Human task assignment',
    icon: 'pi pi-file-edit',
    bgColor: 'bg-blue-500/10',
    iconColor: 'text-blue-500',
    handlerTypes: ['source', 'target'],
    style: {
      headerBg: "#3b82f6", // blue-500
      borderColor: "#3b82f6",
      ringColor: "#bfdbfe", // blue-200
      handleColor: "#3b82f6",
      editTextColor: "#2563eb", // blue-600
    }
  },
  {
    type: 'approval',
    label: 'Approval',
    description: 'Manager approval step',
    icon: 'pi pi-check-circle',
    bgColor: 'bg-violet-500/10',
    iconColor: 'text-violet-500',
    handlerTypes: ['source', 'target'],
    style: {
      headerBg: "#8b5cf6", // violet-500
      borderColor: "#8b5cf6",
      ringColor: "#ddd6fe", // violet-200
      handleColor: "#8b5cf6",
      editTextColor: "#7c3aed", // violet-600
    }
  },
  {
    type: 'automated',
    label: 'Automated',
    description: 'System-triggered action',
    icon: 'pi pi-bolt',
    bgColor: 'bg-amber-500/10',
    iconColor: 'text-amber-500',
    handlerTypes: ['source', 'target'],
    style: {
      headerBg: "#f59e0b", // amber-500
      borderColor: "#f59e0b",
      ringColor: "#fde68a", // amber-200
      handleColor: "#f59e0b",
      editTextColor: "#d97706", // amber-600
    }
  },
  {
    type: 'end',
    label: 'End',
    description: 'Workflow completion',
    icon: 'pi pi-flag',
    bgColor: 'bg-slate-500/10',
    iconColor: 'text-slate-500',
    handlerTypes: ['target'],
    style: {
      headerBg: "#64748b", // slate-500
      borderColor: "#64748b",
      ringColor: "#e2e8f0", // slate-200
      handleColor: "#64748b",
      editTextColor: "#475569", // slate-600
    }
  },
];

export const getNodeItem = (type: NodeTypes) => {
  return nodeItems.find((item) => item.type === type);
}