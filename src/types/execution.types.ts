export type NodeExecutionStatus = "pending" | "running" | "completed" | "failed" | "skipped";

export type ExecutionState = "idle" | "running" | "paused" | "stopped" | "completed" | "error";

export interface ExecutionLogEntry {
    id: string;
    timestamp: Date;
    nodeId: string;
    nodeName: string;
    nodeType: string;
    status: NodeExecutionStatus;
    message: string;
    duration?: number; // in milliseconds
    error?: string;
}

export interface NodeExecutionState {
    nodeId: string;
    status: NodeExecutionStatus;
    startTime?: Date;
    endTime?: Date;
}

