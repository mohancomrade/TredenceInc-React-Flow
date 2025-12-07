import { useState, useCallback, useRef } from "react";
import type { Node, Edge } from "reactflow";
import type { ExecutionState, ExecutionLogEntry, NodeExecutionState } from "../../types/execution.types";

interface UseWorkflowExecutionProps {
    nodes: Node[];
    edges: Edge[];
    onNodeStatusChange?: (nodeId: string, status: NodeExecutionState["status"]) => void;
}

export const useWorkflowExecution = ({ nodes, edges, onNodeStatusChange }: UseWorkflowExecutionProps) => {
    const [executionState, setExecutionState] = useState<ExecutionState>("idle");
    const [logs, setLogs] = useState<ExecutionLogEntry[]>([]);
    const [nodeStates, setNodeStates] = useState<Map<string, NodeExecutionState>>(new Map());
    const executionRef = useRef<{ abort: boolean; pause: boolean }>({ abort: false, pause: false });
    const currentExecutionRef = useRef<Node | null>(null);

    const addLog = useCallback((entry: Omit<ExecutionLogEntry, "id" | "timestamp">) => {
        const logEntry: ExecutionLogEntry = {
            id: `${Date.now()}-${Math.random()}`,
            timestamp: new Date(),
            ...entry,
        };
        setLogs((prev) => [...prev, logEntry]);
    }, []);

    const updateNodeState = useCallback((nodeId: string, status: NodeExecutionState["status"]) => {
        setNodeStates((prev) => {
            const newMap = new Map(prev);
            const current = newMap.get(nodeId) || { nodeId, status: "pending" as const };
            newMap.set(nodeId, {
                ...current,
                status,
                ...(status === "running" && { startTime: new Date() }),
                ...(status === "completed" || status === "failed" ? { endTime: new Date() } : {}),
            });
            return newMap;
        });
        onNodeStatusChange?.(nodeId, status);
    }, [onNodeStatusChange]);

    const findAllStartNodes = useCallback((): Node[] => {
        return nodes.filter((node) => node.data?.processType === "start");
    }, [nodes]);

    const getWorkflowNodes = useCallback((startNode: Node): Set<string> => {
        const workflowNodes = new Set<string>();
        const queue: string[] = [startNode.id];
        
        while (queue.length > 0) {
            const currentNodeId = queue.shift()!;
            if (workflowNodes.has(currentNodeId)) continue;
            
            workflowNodes.add(currentNodeId);
            
            // Add all connected nodes (both incoming and outgoing)
            const outgoingEdges = edges.filter((edge) => edge.source === currentNodeId);
            const incomingEdges = edges.filter((edge) => edge.target === currentNodeId);
            
            outgoingEdges.forEach((edge) => {
                if (!workflowNodes.has(edge.target)) {
                    queue.push(edge.target);
                }
            });
            
            incomingEdges.forEach((edge) => {
                if (!workflowNodes.has(edge.source)) {
                    queue.push(edge.source);
                }
            });
        }
        
        return workflowNodes;
    }, [nodes, edges]);

    const getNextNodes = useCallback((nodeId: string): Node[] => {
        const outgoingEdges = edges.filter((edge) => edge.source === nodeId);
        const nextNodeIds = outgoingEdges.map((edge) => edge.target);
        return nodes.filter((node) => nextNodeIds.includes(node.id));
    }, [nodes, edges]);

    const simulateNodeExecution = useCallback(async (node: Node): Promise<boolean> => {
        const nodeName = node.data?.label || node.data?.processType || node.id;
        const nodeType = node.data?.processType || "unknown";

        updateNodeState(node.id, "running");
        currentExecutionRef.current = node;

        addLog({
            nodeId: node.id,
            nodeName,
            nodeType,
            status: "running",
            message: `Executing ${nodeType} node: ${nodeName}`,
        });

        // Simulate execution delay based on node type
        const delays: Record<string, number> = {
            start: 500,
            task: 2000,
            approval: 1500,
            automated: 1000,
            end: 500,
        };

        const delay = delays[nodeType] || 1000;
        const startTime = Date.now();

        // Wait for delay, checking for pause/abort
        await new Promise<void>((resolve) => {
            const checkInterval = setInterval(() => {
                if (executionRef.current.abort) {
                    clearInterval(checkInterval);
                    resolve();
                } else if (!executionRef.current.pause) {
                    clearInterval(checkInterval);
                    setTimeout(resolve, delay);
                }
            }, 100);
        });

        if (executionRef.current.abort) {
            updateNodeState(node.id, "failed");
            addLog({
                nodeId: node.id,
                nodeName,
                nodeType,
                status: "failed",
                message: `Execution aborted for ${nodeName}`,
                duration: Date.now() - startTime,
            });
            return false;
        }

        const duration = Date.now() - startTime;
        const success = Math.random() > 0.1; // 90% success rate for simulation

        if (success) {
            updateNodeState(node.id, "completed");
            addLog({
                nodeId: node.id,
                nodeName,
                nodeType,
                status: "completed",
                message: `Successfully completed ${nodeType} node: ${nodeName}`,
                duration,
            });
            return true;
        } else {
            updateNodeState(node.id, "failed");
            addLog({
                nodeId: node.id,
                nodeName,
                nodeType,
                status: "failed",
                message: `Execution failed for ${nodeName}`,
                duration,
                error: "Simulated execution error",
            });
            return false;
        }
    }, [addLog, updateNodeState]);

    const executeWorkflow = useCallback(async () => {
        const startNodes = findAllStartNodes();
        if (startNodes.length === 0) {
            addLog({
                nodeId: "",
                nodeName: "System",
                nodeType: "system",
                status: "failed",
                message: "No start node found in workflow",
            });
            setExecutionState("error");
            return;
        }

        setExecutionState("running");
        executionRef.current = { abort: false, pause: false };
        setLogs([]);
        setNodeStates(new Map());

        // Group nodes by workflow (each start node represents a separate workflow)
        const workflows = startNodes.map((startNode) => ({
            startNode,
            workflowNodes: getWorkflowNodes(startNode),
        }));

        addLog({
            nodeId: "",
            nodeName: "System",
            nodeType: "system",
            status: "running",
            message: `Found ${workflows.length} workflow(s) to execute`,
        });

        const executeNode = async (node: Node, workflowId: string, visitedNodes: Set<string>): Promise<void> => {
            if (executionRef.current.abort) return;
            
            // Skip if already visited in this workflow (avoid infinite loops)
            if (visitedNodes.has(node.id)) {
                return;
            }
            visitedNodes.add(node.id);

            // Wait if paused
            while (executionRef.current.pause && !executionRef.current.abort) {
                await new Promise((resolve) => setTimeout(resolve, 100));
            }

            if (executionRef.current.abort) return;

            const success = await simulateNodeExecution(node);
            if (!success || executionRef.current.abort) {
                // If node failed, log but continue with other workflows
                addLog({
                    nodeId: "",
                    nodeName: "System",
                    nodeType: "system",
                    status: "failed",
                    message: `Workflow ${workflowId} execution failed at node: ${node.data?.label || node.id}`,
                });
                return;
            }

            // Check if this is an end node
            if (node.data?.processType === "end") {
                addLog({
                    nodeId: "",
                    nodeName: "System",
                    nodeType: "system",
                    status: "completed",
                    message: `Workflow ${workflowId} execution completed`,
                });
                return;
            }

            const nextNodes = getNextNodes(node.id);
            if (nextNodes.length === 0) {
                // No more nodes to execute in this path
                addLog({
                    nodeId: "",
                    nodeName: "System",
                    nodeType: "system",
                    status: "completed",
                    message: `Workflow ${workflowId} execution completed (no more nodes)`,
                });
                return;
            }

            // Execute next nodes sequentially
            for (const nextNode of nextNodes) {
                if (executionRef.current.abort) break;
                await executeNode(nextNode, workflowId, visitedNodes);
            }
        };

        const executeSingleWorkflow = async (workflow: typeof workflows[0], index: number): Promise<void> => {
            const workflowId = `Workflow ${index + 1}`;
            const visitedNodes = new Set<string>(); // Each workflow has its own visited nodes set
            
            addLog({
                nodeId: "",
                nodeName: "System",
                nodeType: "system",
                status: "running",
                message: `Starting ${workflowId} (${workflow.workflowNodes.size} nodes)`,
            });

            try {
                await executeNode(workflow.startNode, workflowId, visitedNodes);
            } catch (error) {
                addLog({
                    nodeId: "",
                    nodeName: "System",
                    nodeType: "system",
                    status: "failed",
                    message: `${workflowId} execution error: ${error instanceof Error ? error.message : "Unknown error"}`,
                    error: error instanceof Error ? error.message : "Unknown error",
                });
            }
        };

        try {
            // Execute all workflows sequentially (can be changed to parallel if needed)
            for (let i = 0; i < workflows.length; i++) {
                if (executionRef.current.abort) break;
                await executeSingleWorkflow(workflows[i], i);
            }

            // Check if all workflows completed
            if (!executionRef.current.abort) {
                setExecutionState("completed");
                addLog({
                    nodeId: "",
                    nodeName: "System",
                    nodeType: "system",
                    status: "completed",
                    message: `All ${workflows.length} workflow(s) execution completed`,
                });
            }
        } catch (error) {
            setExecutionState("error");
            addLog({
                nodeId: "",
                nodeName: "System",
                nodeType: "system",
                status: "failed",
                message: `Execution error: ${error instanceof Error ? error.message : "Unknown error"}`,
                error: error instanceof Error ? error.message : "Unknown error",
            });
        }
    }, [findAllStartNodes, getWorkflowNodes, simulateNodeExecution, getNextNodes, addLog]);

    const pauseExecution = useCallback(() => {
        executionRef.current.pause = true;
        setExecutionState("paused");
        addLog({
            nodeId: "",
            nodeName: "System",
            nodeType: "system",
            status: "pending",
            message: "Execution paused",
        });
    }, [addLog]);

    const resumeExecution = useCallback(() => {
        executionRef.current.pause = false;
        setExecutionState("running");
        addLog({
            nodeId: "",
            nodeName: "System",
            nodeType: "system",
            status: "running",
            message: "Execution resumed",
        });
        // Execution will continue automatically in the executeNode loop
    }, [addLog]);

    const stopExecution = useCallback(() => {
        executionRef.current.abort = true;
        setExecutionState("stopped");
        addLog({
            nodeId: "",
            nodeName: "System",
            nodeType: "system",
            status: "failed",
            message: "Execution stopped by user",
        });
    }, [addLog]);

    const resetExecution = useCallback(() => {
        executionRef.current = { abort: true, pause: false };
        setExecutionState("idle");
        setLogs([]);
        setNodeStates(new Map());
        currentExecutionRef.current = null;
    }, []);

    const clearLogs = useCallback(() => {
        setLogs([]);
    }, []);

    return {
        executionState,
        logs,
        nodeStates,
        executeWorkflow,
        pauseExecution,
        resumeExecution,
        stopExecution,
        resetExecution,
        clearLogs,
    };
};

