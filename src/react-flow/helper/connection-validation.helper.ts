import type { Node } from "reactflow";
import { CardTypeEnum } from "../../types/sidebar.types";

const allowedConnections: Record<string, any[]> = {
    [CardTypeEnum.START]: [CardTypeEnum.TASK],
    [CardTypeEnum.TASK]: [CardTypeEnum.APPROVAL, CardTypeEnum.AUTOMATED],
    [CardTypeEnum.APPROVAL]: [CardTypeEnum.AUTOMATED, CardTypeEnum.TASK],
    [CardTypeEnum.AUTOMATED]: [CardTypeEnum.TASK, CardTypeEnum.APPROVAL, CardTypeEnum.END],
    [CardTypeEnum.END]: [],
};

export const checkValidConnection = (sourceNode: Node, targetNode: Node) => {
    if (!sourceNode || !targetNode) return { isValid: false, message: "There is no source or target node" };
    const sourceNodeCardType = sourceNode.data.processType;
    const targetNodeCardType = targetNode.data.processType;
    if (!sourceNodeCardType || !targetNodeCardType) return { isValid: false, message: "We cannot connect this node to the target node" };

    return allowedConnections[sourceNodeCardType as keyof typeof allowedConnections].includes(targetNodeCardType) ? { isValid: true, message: `${sourceNodeCardType} can be connected to ${targetNodeCardType}` } : { isValid: false, message: `We cannot connect ${sourceNodeCardType} to ${targetNodeCardType}` };
}