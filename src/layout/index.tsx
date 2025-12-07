import { Outlet } from "react-router-dom"
import Sidebar from "./components/Sidebar"
import { Toaster, type ToastPosition } from "react-hot-toast"
import { ReactFlowProvider } from "reactflow"

const toastOptions = {
    position: "top-right",
}

const BaseLayout = () => {
    return (
        <>
            <div className="w-screen h-screen overflow-hidden">
                <ReactFlowProvider>
                    <div className="flex h-full">
                        <Sidebar />
                        <Outlet />
                    </div>

                </ReactFlowProvider>
            </div>
            <Toaster position={toastOptions.position as ToastPosition} />
        </>
    )
}

export default BaseLayout