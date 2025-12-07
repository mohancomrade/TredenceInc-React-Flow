import { useEffect, useState } from "react";
import { apiClient } from "../lib/apiClient";
import { API_ENDPOINTS } from "../constants/endpoints";
import { toast } from "react-hot-toast";

export const usePositionData = () => {

    const [isLoading, setIsLoading] = useState(true);
    const [positionData, setPositionData] = useState<any>(null);

    useEffect(() => {
        fetchPositionData();
    }, []);

    const fetchPositionData = async () => {
        try {
            const response = await apiClient.get(API_ENDPOINTS.POSITIONS+"/1");
            setPositionData(response);
        } catch (error : any) {
            if (error.toString().includes("404") || error.toString().includes("500")) {
                createPosition();
            } else {
                const errorMessage = error instanceof Error ? error.message : "Unknown error";
                toast.error(errorMessage);
            }
        } finally {
            setIsLoading(false);
        }
    }

    const createPosition = async () => {
        try {
            setIsLoading(true);
            const response = await apiClient.post(API_ENDPOINTS.POSITIONS, {
                id: 1,
                nodes: [],
                edges: [],
                formData: {},
            });
            setPositionData(response);
        }
        catch (error : any) {
            const errorMessage = error instanceof Error ? error.message : "Unknown error";
            toast.error(errorMessage);
        } finally {
            setIsLoading(false);
        }
    }

    return {
        positionData,
        setPositionData,
        fetchPositionData,
        isLoading,
    };
}   