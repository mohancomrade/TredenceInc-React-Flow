import { getNodesBounds, Position, useReactFlow, type Edge, type Node } from "reactflow";
import dagre from "dagre";
import { generateUUID } from "../../lib/uuid";
import toast from "react-hot-toast";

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

export const useFlow = (formData: any, setFormData: (data: any) => void) => {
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
        const { nodes, edges, formData: importedFormData } = data;
        const currentNodes = reactFlow.getNodes();
        const currentNodesBounds = getNodesBounds(currentNodes);
        
        let newX = currentNodesBounds.x + currentNodesBounds.width - 100;

        let newNodeIds: Record<string, string> = {};

        nodes.forEach((node: Node) => {
            const oldId = node.id; // Store the old ID before changing it
            const newId = generateUUID();
            node.id = newId;
            node.position.x = node.position.x + newX + 200;
            newNodeIds[oldId] = newId; // Map old ID to new ID
        });


        edges.forEach((edge: Edge) => {
            edge.id = newNodeIds[edge.source] + "-" + newNodeIds[edge.target];
            edge.source = newNodeIds[edge.source];
            edge.target = newNodeIds[edge.target];
        });
        reactFlow.setNodes([...currentNodes, ...nodes]);
        reactFlow.setEdges([...reactFlow.getEdges(), ...edges]);
        setFormData({...formData, ...importedFormData});
        toast.success('Imported successfully');
    }
    return {
        onAutoLayout,
        onExport,
        onImport
    }
}