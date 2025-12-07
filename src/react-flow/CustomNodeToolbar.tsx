import { NodeToolbar, Position, useReactFlow, type Edge, type Node } from "reactflow";
import { Button } from "primereact/button";
import React from "react";
import { useFlowCanvasStore } from "./store/flow-canvas.store";

const CustomNodeToolbar = React.memo((props: any) => {

    const { setSelectedNode } = useFlowCanvasStore();
    const reactflow = useReactFlow();
    return (
        <NodeToolbar position={Position.Top}>
            <div className="flex items-center bg-white border border-gray-200 h-12 rounded-md overflow-hidden">
                <Button icon="pi pi-pencil" className="bg-white! border-none! text-gray-500! hover:bg-gray-50!" onClick={() => {
                    setSelectedNode(props.id);
                }} />
                <div className="h-6 w-px bg-gray-200 self-center" />
                <Button icon="pi pi-trash" className="bg-white! border-none! text-gray-500! hover:bg-gray-50!" onClick={() => {
                    const nodes = reactflow.getNodes();
                    const updatedNodes = nodes.filter((node: any) => node.id !== props.id);
                    reactflow.setNodes(updatedNodes as Node[]);
                    const edges = reactflow.getEdges();
                    const updatedEdges = edges.filter((edge: any) => edge.source !== props.id && edge.target !== props.id);
                    reactflow.setEdges(updatedEdges as Edge[]);
                }} />
            </div>
        </NodeToolbar>
    )
});

export default CustomNodeToolbar