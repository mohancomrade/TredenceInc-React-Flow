import ReactFlow, { Background, BackgroundVariant, Controls, MiniMap, useReactFlow, type Edge, type Node, useNodesState, useEdgesState, type Connection, Panel } from "reactflow";
import CustomNode from "./CustomNode";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { generateUUID } from "../lib/uuid";
import { checkValidConnection } from "./helper/connection-validation.helper";
import toast from "react-hot-toast";
import { API_ENDPOINTS } from "../constants/endpoints";
import { apiClient } from "../lib/apiClient";
import { Button } from "primereact/button";
import { useFlow } from "./hooks/useFlow";
import { templates } from "../constants/templates";
import TestingPanel from "./components/TestingPanel";
import { useWorkflowExecution } from "./hooks/useWorkflowExecution";
import UnsavedChangesDialog from "./components/UnsavedChangesDialog";


const nodeTypes = {
    custom: CustomNode,
}

const FlowCanvas = React.memo(({ nodes, edges, formData, setFormData }: { nodes: Node[], edges: Edge[], formData: any, setFormData: (data: any) => void }) => {

    const reactflow = useReactFlow();
    const [canvasNodes, setCanvasNodes, onNodesChange] = useNodesState<Node>([]);
    const [canvasEdges, setCanvasEdges, onEdgesChange] = useEdgesState<Edge>([]);
    const skipNextSync = useRef(false);
    const { onAutoLayout, onExport, onImport } = useFlow(formData, setFormData, setCanvasNodes, setCanvasEdges, skipNextSync);
    const [isSavingPositionData, setIsSavingPositionData] = useState(false);
    const [isSandboxVisible, setIsSandboxVisible] = useState(false);
    const [showUnsavedDialog, setShowUnsavedDialog] = useState(false);
    const [pendingNavigation, setPendingNavigation] = useState<(() => void) | null>(null);

    // Track saved state to detect unsaved changes
    const savedStateRef = useRef<{ nodes: Node[]; edges: Edge[]; formData: any }>({
        nodes: [],
        edges: [],
        formData: {},
    });

    // Track the last connection validation result for toast notification
    const lastConnectionValidation = useRef<{ isValid: boolean; message: string } | null>(null);
    const isInitialLoad = useRef(false);

    // Workflow execution
    const {
        executionState,
        logs,
        nodeStates,
        executeWorkflow,
        pauseExecution,
        resumeExecution,
        stopExecution,
        resetExecution,
        clearLogs,
    } = useWorkflowExecution({
        nodes: canvasNodes,
        edges: canvasEdges,
        onNodeStatusChange: (nodeId, status) => {
            setCanvasNodes((prevNodes) =>
                prevNodes.map((node) =>
                    node.id === nodeId
                        ? { ...node, data: { ...node.data, executionStatus: status } }
                        : node
                )
            );
        },
    });

    const isInitialDataLoaded = useRef(false);
    const previousNodesRef = useRef<Node[]>([]);
    const previousEdgesRef = useRef<Edge[]>([]);

    useEffect(() => {
        // Skip sync if we just imported nodes (to prevent overwriting imported nodes)
        if (skipNextSync.current) {
            skipNextSync.current = false;
            return;
        }
        
        // Only sync if props actually changed from parent (not just a re-render)
        const nodesChanged = JSON.stringify(nodes) !== JSON.stringify(previousNodesRef.current);
        const edgesChanged = JSON.stringify(edges) !== JSON.stringify(previousEdgesRef.current);
        
        if (nodesChanged || edgesChanged || !isInitialDataLoaded.current) {
            setCanvasNodes(nodes);
            setCanvasEdges(edges);
            previousNodesRef.current = nodes;
            previousEdgesRef.current = edges;
            
            // Initialize saved state when data is first loaded from API
            if (!isInitialDataLoaded.current && (nodes.length > 0 || edges.length > 0 || Object.keys(formData).length > 0)) {
                savedStateRef.current = {
                    nodes: JSON.parse(JSON.stringify(nodes)),
                    edges: JSON.parse(JSON.stringify(edges)),
                    formData: JSON.parse(JSON.stringify(formData)),
                };
                isInitialDataLoaded.current = true;
            }
        }
    }, [nodes, edges, formData]);

    // Update node execution status when nodeStates change
    useEffect(() => {
        setCanvasNodes((prevNodes) =>
            prevNodes.map((node) => {
                const executionState = nodeStates.get(node.id);
                return executionState
                    ? { ...node, data: { ...node.data, executionStatus: executionState.status } }
                    : { ...node, data: { ...node.data, executionStatus: undefined } };
            })
        );
    }, [nodeStates, setCanvasNodes]);

    useEffect(() => {
        if (isInitialLoad.current || canvasNodes.length === 0) return;
        isInitialLoad.current = true;
        reactflow.fitView({ padding: 0.1, maxZoom: 1.5, minZoom: 0.5, duration: 800, nodes: canvasNodes });
    }, [isInitialLoad.current, canvasNodes]);

    // Check if there are unsaved changes
    const hasUnsavedChanges = useCallback(() => {
        const saved = savedStateRef.current;
        const currentNodesStr = JSON.stringify(canvasNodes.map(n => ({ id: n.id, type: n.type, position: n.position, data: n.data })));
        const savedNodesStr = JSON.stringify(saved.nodes.map(n => ({ id: n.id, type: n.type, position: n.position, data: n.data })));
        const currentEdgesStr = JSON.stringify(canvasEdges);
        const savedEdgesStr = JSON.stringify(saved.edges);
        const currentFormDataStr = JSON.stringify(formData);
        const savedFormDataStr = JSON.stringify(saved.formData);

        return currentNodesStr !== savedNodesStr || 
               currentEdgesStr !== savedEdgesStr || 
               currentFormDataStr !== savedFormDataStr;
    }, [canvasNodes, canvasEdges, formData]);

    const updatePositionData = async () => {
        setIsSavingPositionData(true);
        try {
            await apiClient.put(API_ENDPOINTS.POSITIONS + `/1`, { id: 1, nodes: canvasNodes, edges: canvasEdges, formData: formData });
            // Update saved state after successful save
            savedStateRef.current = {
                nodes: JSON.parse(JSON.stringify(canvasNodes)),
                edges: JSON.parse(JSON.stringify(canvasEdges)),
                formData: JSON.parse(JSON.stringify(formData)),
            };
            toast.success('Position data saved successfully');
        } catch (error: any) {
            const errorMessage = error instanceof Error ? error.message : "Failed to save position data";
            toast.error(errorMessage);
        } finally {
            setIsSavingPositionData(false);
        }
    }

    // Handle browser refresh/navigation
    useEffect(() => {
        const handleBeforeUnload = (e: BeforeUnloadEvent) => {
            if (hasUnsavedChanges()) {
                e.preventDefault();
                e.returnValue = ''; // Chrome requires returnValue to be set
                return ''; // For older browsers
            }
        };

        window.addEventListener('beforeunload', handleBeforeUnload);

        return () => {
            window.removeEventListener('beforeunload', handleBeforeUnload);
        };
    }, [hasUnsavedChanges]);

    const handleConfirmLeave = () => {
        setShowUnsavedDialog(false);
        if (pendingNavigation) {
            pendingNavigation();
            setPendingNavigation(null);
        } else {
            // Allow browser refresh
            window.location.reload();
        }
    };

    const handleCancelLeave = () => {
        setShowUnsavedDialog(false);
        setPendingNavigation(null);
    };

    const onDragOver = useCallback((event: React.DragEvent) => {
        event.preventDefault();
        event.dataTransfer.dropEffect = "move";
    }, []);

    const onDrop = useCallback((event: React.DragEvent) => {
        event.preventDefault();
        const nodeType = event.dataTransfer.getData("application/reactflow");
        const position = reactflow.screenToFlowPosition({
            x: event.clientX,
            y: event.clientY,
        });
        const id = generateUUID();
        const newNode: Node = {
            id,
            type: "custom",
            position,
            data: { processType: nodeType },
        }
        setCanvasNodes([...canvasNodes, newNode]);
    }, [canvasNodes, reactflow]);

    const onConnect = useCallback((connection: Connection) => {
        if (!connection.source || !connection.target) return;
        const id = connection.source + "-" + connection.target;
        const newEdge: Edge = {
            id,
            source: connection.source,
            target: connection.target,
        }
        setCanvasEdges([...canvasEdges, newEdge]);
    }, [canvasEdges, reactflow]);

    const isValidConnection = useCallback((connection: Connection) => {
        if (!connection.source || !connection.target) {
            lastConnectionValidation.current = { isValid: false, message: "Invalid connection" };
            return false;
        }
        const sourceNode = canvasNodes.find((node) => node.id === connection.source);
        const targetNode = canvasNodes.find((node) => node.id === connection.target);
        if (!sourceNode || !targetNode) {
            lastConnectionValidation.current = { isValid: false, message: "Source or target node not found" };
            return false;
        }
        const validationResult = checkValidConnection(sourceNode, targetNode);
        lastConnectionValidation.current = validationResult;
        return validationResult.isValid;
    }, [canvasNodes]);

    const onConnectEnd = useCallback((_event: MouseEvent | TouchEvent) => {
        if (lastConnectionValidation.current) {
            const { isValid, message } = lastConnectionValidation.current;
            if (isValid) {
                toast.success(message);
            } else {
                toast.error(message);
            }
            // Reset after showing toast
            lastConnectionValidation.current = null;
        }
    }, []);

    return (
        <div className="w-full h-full relative">
            {hasUnsavedChanges() && (
                <div className="absolute top-2 left-1/2 transform -translate-x-1/2 z-50 bg-yellow-500 text-white px-4 py-2 rounded-md shadow-lg flex items-center gap-2">
                    <i className="pi pi-exclamation-triangle"></i>
                    <span className="text-sm font-medium">You have unsaved changes</span>
                </div>
            )}
            <ReactFlow fitViewOptions={{ padding: 0.1, maxZoom: 1.5, minZoom: 0.5, duration: 800 }} panOnScroll={true} zoomOnPinch={true} zoomOnScroll={false} panOnDrag={true} onDragOver={onDragOver} onDrop={onDrop} nodeTypes={nodeTypes} nodes={canvasNodes} edges={canvasEdges} onEdgesChange={onEdgesChange} onConnect={onConnect} isValidConnection={isValidConnection} onNodesChange={onNodesChange} onConnectEnd={onConnectEnd}>
                <Background variant={BackgroundVariant.Dots} gap={12} size={1} />
                <Controls />
                <MiniMap pannable zoomable />
                <Panel position="top-center" className="w-full">
                    <div className="flex gap-2 bg-white p-2 rounded-md">
                        {
                            templates.map((template) => (
                                <Button key={template.id} type="button" label={template.name} icon="pi pi-file-import" onClick={() => {
                                    onImport(template);
                                }} />
                            ))
                        }
                    </div>
                </Panel>
                <Panel position="top-right">
                    <div className="flex gap-2 bg-white p-2 rounded-md">
                        <Button type="button" label="Import" onClick={() => {
                            const file = document.createElement('input');
                            file.type = 'file';
                            file.accept = '.json';
                            file.onchange = (e) => {
                                const file = (e.target as HTMLInputElement).files?.[0];
                                const reader = new FileReader();
                                reader.onload = (e) => {
                                    const data = JSON.parse(e.target?.result as string);
                                    onImport(data);
                                }
                                // reader.onerror = (e) => {
                                //     toast.error('Error reading file');
                                // }
                                reader.readAsText(file as Blob);
                            }
                            file.click();
                        }} />
                        <Button type="button" label="Auto Layout" onClick={() => {
                            onAutoLayout();
                        }} />
                        <Button type="button" label="Export" onClick={onExport} />
                        <Button 
                            type="button" 
                            label="Save" 
                            onClick={updatePositionData}
                            loading={isSavingPositionData}
                            disabled={isSavingPositionData}
                            severity={hasUnsavedChanges() ? "warning" : undefined}
                            icon={hasUnsavedChanges() ? "pi pi-exclamation-triangle" : "pi pi-save"}
                        />
                        <Button 
                            type="button" 
                            label="Sandbox" 
                            icon="pi pi-play-circle"
                            onClick={() => setIsSandboxVisible(true)}
                            severity="info"
                        />
                    </div>
                </Panel>
            </ReactFlow>
            <TestingPanel
                visible={isSandboxVisible}
                onHide={() => setIsSandboxVisible(false)}
                executionState={executionState}
                logs={logs}
                onStart={executeWorkflow}
                onPause={pauseExecution}
                onResume={resumeExecution}
                onStop={stopExecution}
                onReset={() => {
                    resetExecution();
                    setCanvasNodes((prevNodes) =>
                        prevNodes.map((node) => ({
                            ...node,
                            data: { ...node.data, executionStatus: undefined },
                        }))
                    );
                }}
                onClearLogs={clearLogs}
            />
            <UnsavedChangesDialog
                visible={showUnsavedDialog}
                onConfirm={handleConfirmLeave}
                onCancel={handleCancelLeave}
            />
        </div>
    )
})

export default FlowCanvas