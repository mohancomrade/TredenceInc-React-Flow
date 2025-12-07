import { nodeItems } from "../../constants/staticData"
import SidebarCard from "./SidebarCard"

const Sidebar = () => {
    return (
        <div className="min-w-[250px] h-full bg-white border-r border-gray-200 overflow-y-auto">
            <div className="p-2">
                {nodeItems.map((item) => (
                    <SidebarCard key={item.type} item={item} />
                ))}
            </div>
        </div>
    )
}

export default Sidebar