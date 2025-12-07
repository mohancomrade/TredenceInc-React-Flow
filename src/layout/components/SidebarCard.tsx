import type { NodeItem } from "../../types/sidebar.types";

interface SidebarCardProps {
    item: NodeItem;
    onDragStart?: (event: React.DragEvent, nodeType: NodeItem["type"]) => void;
}

const SidebarCard = ({
    item,
    onDragStart,
}: SidebarCardProps) => {
    const handleDragStart = (e: React.DragEvent) => {
        if (onDragStart) {
            onDragStart(e, item.type);
        } else {
            // Default drag behavior
            e.dataTransfer.setData("application/reactflow", item.type);
            e.dataTransfer.effectAllowed = "move";
        }
    };

    return (
        <div
            draggable
            onDragStart={handleDragStart}
            className="m-2 rounded-lg shadow-md hover:shadow-lg transition-all duration-200 cursor-grab active:cursor-grabbing overflow-hidden bg-white group"
        >
            {/* Header Section with Connection Tabs */}
            <div
                className="relative px-4 py-3 flex items-center gap-3"
                style={{ backgroundColor: item.style.headerBg }}
            >

                {/* Icon */}
                <div className="flex items-center justify-center">
                    <i className={item.icon} style={{ color: 'white', fontSize: '18px' }}></i>
                </div>

                {/* Title */}
                <div className="flex-1">
                    <h3 className="text-white font-semibold text-sm">{item.label}</h3>
                </div>


            </div>

            {/* Body Section */}
            <div className="px-4 py-3 bg-white">
                <p className="text-sm text-gray-600">{item.description}</p>
            </div>
        </div>
    );
};

export default SidebarCard;

