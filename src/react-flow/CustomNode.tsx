import React from "react"
import { getNodeItem } from "../constants/staticData";
import { type NodeProps } from "reactflow";
import CustomEdgeHandler from "./CustomEdgeHandler";
import CustomNodeToolbar from "./CustomNodeToolbar";

const CustomNode = React.memo((props) => {
    const { data } = props as NodeProps;
    const nodeItem = getNodeItem(data.type || data.processType);
    

    if (!nodeItem) {
        return (
            <div className="w-full h-full bg-white border border-gray-200 rounded-md p-2">
                <h1>{data.label || "Unknown Node"}</h1>
            </div>
        );
    }

    return (
        <>
            <CustomNodeToolbar {...props} />
            <CustomEdgeHandler handlerTypes={nodeItem.handlerTypes} {...props} />
            <div
                className="w-full h-full rounded-md overflow-hidden shadow-sm"
                style={{
                    border: `2px solid ${nodeItem.style.borderColor}`,
                    backgroundColor: nodeItem.bgColor.replace('/10', '') + '15',
                }}
            >
                {/* Header */}
                <div
                    className="px-3 py-2 flex items-center gap-2"
                    style={{ backgroundColor: nodeItem.style.headerBg }}
                >
                    <i className={nodeItem.icon} style={{ color: 'white' }}></i>
                    <h2 className="text-sm font-semibold text-white">{nodeItem.label}</h2>
                </div>

                {/* Body */}
                <div className="px-3 py-2 bg-white">
                    <p className="text-xs text-gray-600">{nodeItem.description}</p>
                    {data.label && data.label !== nodeItem.label && (
                        <p className="text-xs mt-1 font-medium" style={{ color: nodeItem.style.editTextColor }}>
                            {data.label}
                        </p>
                    )}
                </div>
            </div>
        </>
    )
})

export default CustomNode