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


const nodeTypes = {
    custom: CustomNode,
}

const FlowCanvas = React.memo(({ nodes, edges, formData, setFormData }: { nodes: Node[], edges: Edge[], formData: any, setFormData: (data: any) => void }) => {

    const reactflow = useReactFlow();
    const { onAutoLayout, onExport, onImport } = useFlow(formData, setFormData);
    const [canvasNodes, setCanvasNodes, onNodesChange] = useNodesState<Node>([]);
    const [canvasEdges, setCanvasEdges, onEdgesChange] = useEdgesState<Edge>([]);
    const [isSavingPositionData, setIsSavingPositionData] = useState(false);

    // Track the last connection validation result for toast notification
    const lastConnectionValidation = useRef<{ isValid: boolean; message: string } | null>(null);
    const isInitialLoad = useRef(false);

    useEffect(() => {
        setCanvasNodes(nodes);
        setCanvasEdges(edges);

    }, [nodes, edges]);

    useEffect(() => {
        if (isInitialLoad.current || canvasNodes.length === 0) return;
        isInitialLoad.current = true;
        reactflow.fitView({ padding: 0.1, maxZoom: 1.5, minZoom: 0.5, duration: 800, nodes: canvasNodes });
    }, [isInitialLoad.current, canvasNodes]);

    const updatePositionData = async () => {
        setIsSavingPositionData(true);
        try {
            await apiClient.put(API_ENDPOINTS.POSITIONS + `/1`, { id: 1, nodes: canvasNodes, edges: canvasEdges, formData: formData });
            toast.success('Position data saved successfully');
        } catch (error: any) {
            const errorMessage = error instanceof Error ? error.message : "Failed to save position data";
            toast.error(errorMessage);
        } finally {
            setIsSavingPositionData(false);
        }
    }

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
        <div className="w-full h-full">
            <ReactFlow fitViewOptions={{ padding: 0.1, maxZoom: 1.5, minZoom: 0.5, duration: 800 }} panOnScroll={true} zoomOnPinch={true} zoomOnScroll={false} panOnDrag={true} onDragOver={onDragOver} onDrop={onDrop} nodeTypes={nodeTypes} nodes={canvasNodes} edges={canvasEdges} onEdgesChange={onEdgesChange} onConnect={onConnect} isValidConnection={isValidConnection} onNodesChange={onNodesChange} onConnectEnd={onConnectEnd}>
                <Background variant={BackgroundVariant.Dots} gap={12} size={1} />
                <Controls />
                <MiniMap pannable zoomable />
                <Panel position="top-center">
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
                        <Button type="button" label="Save" onClick={updatePositionData}
                            loading={isSavingPositionData}
                            disabled={isSavingPositionData}
                        />
                    </div>
                </Panel>
            </ReactFlow>
        </div>
    )
})

export default FlowCanvas