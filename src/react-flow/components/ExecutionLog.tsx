import React from "react";
import type { ExecutionLogEntry } from "../../types/execution.types";
import { Button } from "primereact/button";

interface ExecutionLogProps {
    logs: ExecutionLogEntry[];
    onClear?: () => void;
}

const ExecutionLog: React.FC<ExecutionLogProps> = ({ logs, onClear }) => {
    const getStatusColor = (status: ExecutionLogEntry["status"]) => {
        switch (status) {
            case "completed":
                return "text-green-600 bg-green-50";
            case "failed":
                return "text-red-600 bg-red-50";
            case "running":
                return "text-blue-600 bg-blue-50";
            case "pending":
                return "text-gray-600 bg-gray-50";
            case "skipped":
                return "text-yellow-600 bg-yellow-50";
            default:
                return "text-gray-600 bg-gray-50";
        }
    };

    const getStatusIcon = (status: ExecutionLogEntry["status"]) => {
        switch (status) {
            case "completed":
                return "pi pi-check-circle";
            case "failed":
                return "pi pi-times-circle";
            case "running":
                return "pi pi-spin pi-spinner";
            case "pending":
                return "pi pi-clock";
            case "skipped":
                return "pi pi-minus-circle";
            default:
                return "pi pi-info-circle";
        }
    };

    const formatTimestamp = (date: Date) => {
        return new Date(date).toLocaleTimeString("en-US", {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            fractionalSecondDigits: 3,
        });
    };

    const formatDuration = (duration?: number) => {
        if (!duration) return "";
        return duration < 1000 ? `${duration}ms` : `${(duration / 1000).toFixed(2)}s`;
    };

    return (
        <div className="flex flex-col h-full">
            <div className="flex items-center justify-between p-3 border-b border-gray-200 bg-gray-50">
                <h3 className="text-sm font-semibold text-gray-700">Execution Log</h3>
                {onClear && (
                    <Button
                        icon="pi pi-trash"
                        className="p-2 text-xs"
                        severity="secondary"
                        text
                        onClick={onClear}
                        tooltip="Clear logs"
                        tooltipOptions={{ position: "left" }}
                        disabled={logs.length === 0}
                    />
                )}
            </div>
            <div className="flex-1 overflow-y-auto p-3">
                {logs.length === 0 ? (
                    <div className="flex items-center justify-center h-full text-gray-400 text-sm">
                        No execution logs yet
                    </div>
                ) : (
                    <div className="space-y-2">
                        {logs.map((log) => (
                            <div
                                key={log.id}
                                className={`p-2 rounded-md text-xs ${getStatusColor(log.status)}`}
                            >
                                <div className="flex items-start gap-2">
                                    <i className={`${getStatusIcon(log.status)} mt-0.5`}></i>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <span className="font-medium">{log.nodeName}</span>
                                            <span className="text-gray-500">({log.nodeType})</span>
                                            {log.duration && (
                                                <span className="text-gray-500">
                                                    • {formatDuration(log.duration)}
                                                </span>
                                            )}
                                        </div>
                                        <div className="mt-1 text-gray-700">{log.message}</div>
                                        {log.error && (
                                            <div className="mt-1 text-red-600 font-mono text-xs">
                                                Error: {log.error}
                                            </div>
                                        )}
                                        <div className="mt-1 text-gray-500">
                                            {formatTimestamp(log.timestamp)}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default ExecutionLog;

