import { type Edge, type Node } from "reactflow"
import 'reactflow/dist/style.css';
import FlowCanvas from "../react-flow/FlowCanvas"
import { usePositionData } from "../hooks/usePositionData";
import { useEffect, useState } from "react";
import ConfigurationSidebar from "../layout/components/ConfigurationSidebar";

const HomePage = () => {
    const { positionData, isLoading } = usePositionData();

    const [nodes, setNodes] = useState<Node[]>([]);
    const [edges, setEdges] = useState<Edge[]>([]);
    const [formData, setFormData] = useState<any>({});

    useEffect(() => {
        if (positionData && !isLoading) {
            setNodes(positionData?.nodes || []);
            setEdges(positionData?.edges || []);
            setFormData(positionData?.formData || {});
        } else {
            setNodes([]);
            setEdges([]);
            setFormData({});
        }
    }, [positionData, isLoading]);



    if (isLoading) {
        return <div className="w-full h-full flex items-center justify-center">Loading...</div>;
    }
    return (
        <>
            <FlowCanvas nodes={nodes} edges={edges} formData={formData} setFormData={setFormData} />
            <ConfigurationSidebar formData={formData} setFormData={setFormData} />
        </>
    )
}

export default HomePage