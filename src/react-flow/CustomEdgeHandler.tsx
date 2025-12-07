import React from "react";
import { Handle, Position, type HandleType } from "reactflow"

const CustomEdgeHandler = React.memo(({ handlerTypes }: { handlerTypes: HandleType[] }) => {

    return (
        <>
            {handlerTypes.map((type) => (
                <Handle key={type} type={type} position={type === 'source' ? Position.Right : Position.Left} />
            ))}
        </>
    );
});

export default CustomEdgeHandler