import React from "react";
import { Dialog } from "primereact/dialog";
import { Button } from "primereact/button";

interface UnsavedChangesDialogProps {
    visible: boolean;
    onConfirm: () => void;
    onCancel: () => void;
}

const UnsavedChangesDialog: React.FC<UnsavedChangesDialogProps> = ({
    visible,
    onConfirm,
    onCancel,
}) => {
    return (
        <Dialog
            visible={visible}
            onHide={onCancel}
            header="Unsaved Changes"
            modal
            className="w-96"
            footer={
                <div className="flex justify-end gap-2">
                    <Button
                        label="Cancel"
                        icon="pi pi-times"
                        onClick={onCancel}
                        severity="secondary"
                        outlined
                    />
                    <Button
                        label="Leave Without Saving"
                        icon="pi pi-exclamation-triangle"
                        onClick={onConfirm}
                        severity="danger"
                    />
                </div>
            }
        >
            <div className="flex items-start gap-3">
                <i className="pi pi-exclamation-triangle text-yellow-500 text-2xl"></i>
                <div className="flex-1">
                    <p className="text-gray-700 mb-2">
                        You have unsaved changes. If you refresh the page, all unsaved changes will be lost.
                    </p>
                    <p className="text-sm text-gray-500">
                        Are you sure you want to leave without saving?
                    </p>
                </div>
            </div>
        </Dialog>
    );
};

export default UnsavedChangesDialog;

