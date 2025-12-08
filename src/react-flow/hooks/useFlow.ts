import { getNodesBounds, Position, useReactFlow, type Edge, type Node } from "reactflow";
import dagre from "dagre";
import { generateUUID } from "../../lib/uuid";
import toast from "react-hot-toast";
import type React from "react";

const dagreGraph = new dagre.graphlib.Graph();
dagreGraph.setDefaultEdgeLabel(() => ({}));

const getLayoutedElements = (nodes: Node[], edges: Edge[], direction = 'LR') => {
    const isHorizontal = direction === 'LR';
    dagreGraph.setGraph({ rankdir: direction });

    nodes.forEach((node) => {
        dagreGraph.setNode(node.id, { width: node.width || 0, height: node.height || 0 });
    });

    edges.forEach((edge) => {
        dagreGraph.setEdge(edge.source, edge.target);
    });

    dagre.layout(dagreGraph);

    nodes.forEach((node) => {
        const nodeWithPosition = dagreGraph.node(node.id);
        node.targetPosition = isHorizontal ? Position.Left : Position.Top;
        node.sourcePosition = isHorizontal ? Position.Right : Position.Bottom;

        // We are shifting the dagre node position (anchor=center center) to the top left
        // so it matches the React Flow node anchor point (top left).
        node.position = {
            x: nodeWithPosition.x - (node.width || 0) / 2,
            y: nodeWithPosition.y - (node.height || 0) / 2,
        };

        return node;
    });

    return { nodes, edges };
};

export const useFlow = (
    formData: any, 
    setFormData: (data: any) => void,
    setNodes?: (nodes: Node[] | ((nodes: Node[]) => Node[])) => void,
    setEdges?: (edges: Edge[] | ((edges: Edge[]) => Edge[])) => void,
    skipSyncRef?: React.MutableRefObject<boolean>
) => {
    const reactFlow = useReactFlow();

    const onAutoLayout = () => {
        const nodes = reactFlow.getNodes();
        const edges = reactFlow.getEdges();

        const { nodes: layoutedNodes, edges: layoutedEdges } = getLayoutedElements(
            nodes,
            edges
        );
        reactFlow.setNodes(layoutedNodes);
        reactFlow.setEdges(layoutedEdges);
    }

    const onExport = () => {
        const nodes = reactFlow.getNodes();
        const edges = reactFlow.getEdges();
        const positionData = {
            nodes,
            edges,
            formData,
        };

        // Convert positionData to JSON string
        const jsonString = JSON.stringify(positionData, null, 2);
        
        // Create a blob with the JSON data
        const blob = new Blob([jsonString], { type: 'application/json' });
        
        // Create a download link
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'position-data.json';
        
        // Trigger download
        document.body.appendChild(link);
        link.click();
        
        // Clean up
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    }

    const onImport = (data: any) => {
        try {
            console.log('Importing template:', data);
            // Handle both template format and full workflow format
            const nodes = data.nodes || [];
            const edges = data.edges || [];
            const importedFormData = data.formData || {};
            
            
            if (!nodes || nodes.length === 0) {
                toast.error('No nodes found in template');
                return;
            }

            const currentNodes = reactFlow.getNodes();
            const currentEdges = reactFlow.getEdges();
            
            // Calculate position offset for new nodes
            let newX = 0;
            if (currentNodes.length > 0) {
                const currentNodesBounds = getNodesBounds(currentNodes);
                newX = currentNodesBounds.x + currentNodesBounds.width + 200;
            }

            let newNodeIds: Record<string, string> = {};

            // Clone nodes and assign new IDs
            const importedNodes = nodes.map((node: Node) => {
                if (!node.id) {
                    node.id = generateUUID();
                }
                const oldId = node.id;
                const newId = generateUUID();
                newNodeIds[oldId] = newId;
                
                return {
                    ...node,
                    id: newId,
                    type: node.type || 'custom',
                    position: {
                        x: (node.position?.x || 0) + newX,
                        y: node.position?.y || 0
                    },
                    data: node.data || {}
                };
            });

            // Update edges with new node IDs
            const importedEdges = edges.map((edge: Edge) => {
                if (!edge.source || !edge.target) {
                    return null;
                }
                
                const newSource = newNodeIds[edge.source];
                const newTarget = newNodeIds[edge.target];
                
                if (!newSource || !newTarget) {
                    console.warn(`Skipping edge with invalid source or target: ${edge.source} -> ${edge.target}. Available node IDs:`, Object.keys(newNodeIds));
                    return null;
                }
                
                return {
                    ...edge,
                    id: `${newSource}-${newTarget}`,
                    source: newSource,
                    target: newTarget
                };
            }).filter((edge: Edge | null): edge is Edge => edge !== null);
            
            console.log(`Successfully mapped ${importedEdges.length} out of ${edges.length} edges`);

            // Validate imported nodes before adding
            const validNodes = importedNodes.filter((node: Node) => {
                if (!node.id || !node.type || !node.data) {
                    return false;
                }
                return true;
            });
            
            
            if (validNodes.length === 0) {
                toast.error('No valid nodes to import');
                return;
            }
            
            // Add nodes and edges to canvas
            // Use setters directly if provided (from useNodesState/useEdgesState) as they manage the state
            if (setNodes && setEdges) {
                
                // Set flag to skip next prop sync
                if (skipSyncRef) {
                    skipSyncRef.current = true;
                }
                
                setNodes((prevNodes) => {
                    const updated = [...prevNodes, ...validNodes];
                    console.log(`Nodes updated: ${prevNodes.length} -> ${updated.length}`, updated);
                    // Also update reactFlow internal state
                    reactFlow.setNodes(updated);
                    return updated;
                });
                setEdges((prevEdges) => {
                    const updated = [...prevEdges, ...importedEdges];
                    reactFlow.setEdges(updated);
                    return updated;
                });
            } else {
                reactFlow.setNodes([...currentNodes, ...validNodes]);
                reactFlow.setEdges([...currentEdges, ...importedEdges]);
            }
            
            // Merge form data
            if (Object.keys(importedFormData).length > 0) {
                setFormData({...formData, ...importedFormData});
            }
            
            // Fit view to show all nodes after a short delay to ensure nodes are rendered
            setTimeout(() => {
                const allNodes = setNodes ? reactFlow.getNodes() : [...currentNodes, ...validNodes];
                if (allNodes.length > 0) {
                    reactFlow.fitView({ padding: 0.2, duration: 400, nodes: allNodes });
                }
            }, 200);
            
            toast.success(`Imported ${validNodes.length} node(s) and ${importedEdges.length} edge(s) successfully`);
        } catch (error) {
            toast.error(`Failed to import template: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    }
    return {
        onAutoLayout,
        onExport,
        onImport
    }
}