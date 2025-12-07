import React from "react"
import { getNodeItem } from "../constants/staticData";
import { type NodeProps } from "reactflow";
import CustomEdgeHandler from "./CustomEdgeHandler";
import CustomNodeToolbar from "./CustomNodeToolbar";
import type { NodeExecutionStatus } from "../types/execution.types";

const CustomNode = React.memo((props) => {
    const { data } = props as NodeProps;
    const nodeItem = getNodeItem(data.type || data.processType);
    const executionStatus: NodeExecutionStatus | undefined = data.executionStatus;
    

    if (!nodeItem) {
        return (
            <div className="w-full h-full bg-white border border-gray-200 rounded-md p-2">
                <h1>{data.label || "Unknown Node"}</h1>
            </div>
        );
    }

    const getExecutionStatusStyle = () => {
        if (!executionStatus) return {};
        
        switch (executionStatus) {
            case "running":
                return {
                    border: "3px solid #3b82f6",
                    boxShadow: "0 0 10px rgba(59, 130, 246, 0.5)",
                    animation: "pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite",
                };
            case "completed":
                return {
                    border: "3px solid #10b981",
                    boxShadow: "0 0 10px rgba(16, 185, 129, 0.3)",
                };
            case "failed":
                return {
                    border: "3px solid #ef4444",
                    boxShadow: "0 0 10px rgba(239, 68, 68, 0.3)",
                };
            case "pending":
                return {
                    border: "3px solid #6b7280",
                    opacity: 0.7,
                };
            default:
                return {};
        }
    };

    const getStatusBadge = () => {
        if (!executionStatus) return null;

        const badgeConfig = {
            running: { icon: "pi pi-spin pi-spinner", color: "bg-blue-500", text: "Running" },
            completed: { icon: "pi pi-check-circle", color: "bg-green-500", text: "Completed" },
            failed: { icon: "pi pi-times-circle", color: "bg-red-500", text: "Failed" },
            pending: { icon: "pi pi-clock", color: "bg-gray-500", text: "Pending" },
            skipped: { icon: "pi pi-minus-circle", color: "bg-yellow-500", text: "Skipped" },
        };

        const config = badgeConfig[executionStatus];
        if (!config) return null;

        return (
            <div className={`absolute -top-2 -right-2 ${config.color} text-white rounded-full p-1 shadow-lg`}>
                <i className={`${config.icon} text-xs`}></i>
            </div>
        );
    };

    return (
        <>
            <CustomNodeToolbar {...props} />
            <CustomEdgeHandler handlerTypes={nodeItem.handlerTypes} {...props} />
            <div
                className="w-full h-full rounded-md overflow-hidden shadow-sm relative"
                style={{
                    border: `2px solid ${nodeItem.style.borderColor}`,
                    backgroundColor: nodeItem.bgColor.replace('/10', '') + '15',
                    ...getExecutionStatusStyle(),
                }}
            >
                {getStatusBadge()}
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