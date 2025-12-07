import { create } from "zustand";

type FlowCanvasStoreType = {
    selectedNode: string | null;
    setSelectedNode: (nodeId: string | null) => void;
}

export const useFlowCanvasStore = create<FlowCanvasStoreType>((set) => ({
    selectedNode: null,
    setSelectedNode: (nodeId) => set({ selectedNode: nodeId }),
}));