import type { HandleType } from "reactflow";

export type NodeTypes = "start" | "task" | "approval" | "automated" | "end";

export const CardTypeEnum = {
    START: "start",
    TASK: "task",
    APPROVAL: "approval",
    AUTOMATED: "automated",
    END: "end",
} as const;

export interface NodeItem {
    type: NodeTypes;
    label: string;
    description: string;
    icon: string;
    bgColor: string;
    iconColor: string;
    handlerTypes: HandleType[];
    style: {
        headerBg: string;
        borderColor: string;
        ringColor: string;
        handleColor: string;
        editTextColor: string;
    }
  }
  

  export interface SideBarProps {
    onDragStart: (event: React.DragEvent, nodeType: NodeTypes) => void;
  }