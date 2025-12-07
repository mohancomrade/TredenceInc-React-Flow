import React from "react";
import { Sidebar } from "primereact/sidebar";
import { Button } from "primereact/button";
import ExecutionLog from "./ExecutionLog";
import type { ExecutionState } from "../../types/execution.types";
import type { ExecutionLogEntry } from "../../types/execution.types";

interface TestingPanelProps {
    visible: boolean;
    onHide: () => void;
    executionState: ExecutionState;
    logs: ExecutionLogEntry[];
    onStart: () => void;
    onPause: () => void;
    onResume: () => void;
    onStop: () => void;
    onReset: () => void;
    onClearLogs: () => void;
}

const TestingPanel: React.FC<TestingPanelProps> = ({
    visible,
    onHide,
    executionState,
    logs,
    onStart,
    onPause,
    onResume,
    onStop,
    onReset,
    onClearLogs,
}) => {
    const getStateColor = () => {
        switch (executionState) {
            case "running":
                return "bg-blue-500";
            case "paused":
                return "bg-yellow-500";
            case "completed":
                return "bg-green-500";
            case "error":
            case "stopped":
                return "bg-red-500";
            default:
                return "bg-gray-500";
        }
    };

    const getStateLabel = () => {
        switch (executionState) {
            case "running":
                return "Running";
            case "paused":
                return "Paused";
            case "completed":
                return "Completed";
            case "error":
                return "Error";
            case "stopped":
                return "Stopped";
            default:
                return "Idle";
        }
    };

    return (
        <Sidebar
            visible={visible}
            onHide={onHide}
            position="right"
            className="w-full md:w-96"
            header={
                <div className="flex items-center justify-between w-full">
                    <div className="flex items-center gap-3">
                        <h2 className="text-lg font-semibold text-gray-700">Workflow Testing / Sandbox</h2>
                        <div className="flex items-center gap-2">
                            <div className={`w-2 h-2 rounded-full ${getStateColor()}`}></div>
                            <span className="text-xs text-gray-600">{getStateLabel()}</span>
                        </div>
                    </div>
                </div>
            }
        >
            <div className="flex flex-col" style={{ height: "calc(100vh - 60px)" }}>
                {/* Controls */}
                <div className="p-3 border-b border-gray-200 bg-white shrink-0">
                    <div className="flex flex-col gap-2">
                        <div className="flex items-center gap-2 flex-wrap">
                            <Button
                                label="Start"
                                icon="pi pi-play"
                                onClick={onStart}
                                disabled={executionState === "running" || executionState === "paused"}
                                severity="success"
                                size="small"
                                className="flex-1"
                            />
                            {executionState === "running" ? (
                                <Button
                                    label="Pause"
                                    icon="pi pi-pause"
                                    onClick={onPause}
                                    severity="warning"
                                    size="small"
                                    className="flex-1"
                                />
                            ) : executionState === "paused" ? (
                                <Button
                                    label="Resume"
                                    icon="pi pi-play"
                                    onClick={onResume}
                                    severity="info"
                                    size="small"
                                    className="flex-1"
                                />
                            ) : null}
                        </div>
                        <div className="flex items-center gap-2">
                            <Button
                                label="Stop"
                                icon="pi pi-stop"
                                onClick={onStop}
                                disabled={executionState === "idle" || executionState === "stopped" || executionState === "completed"}
                                severity="danger"
                                size="small"
                                className="flex-1"
                            />
                            <Button
                                label="Reset"
                                icon="pi pi-refresh"
                                onClick={onReset}
                                severity="secondary"
                                size="small"
                                className="flex-1"
                            />
                        </div>
                        <div className="text-xs text-gray-500 text-center pt-2">
                            {logs.length} log{logs.length !== 1 ? "s" : ""}
                        </div>
                    </div>
                </div>

                {/* Execution Log */}
                <div className="flex-1 overflow-hidden min-h-0">
                    <ExecutionLog logs={logs} onClear={onClearLogs} />
                </div>
            </div>
        </Sidebar>
    );
};

export default TestingPanel;

