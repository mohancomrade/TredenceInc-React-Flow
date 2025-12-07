import { Sidebar } from "primereact/sidebar";
import { useFlowCanvasStore } from "../../react-flow/store/flow-canvas.store";
import { useEffect, useState } from "react";
import { formConfigurations } from "../../constants/formconfigurations";
import { toast } from "react-hot-toast";
import { useReactFlow, type Node } from "reactflow";
import { InputText } from "primereact/inputtext";
import { Dropdown } from "primereact/dropdown";
import { Checkbox } from "primereact/checkbox";
import { InputTextarea } from "primereact/inputtextarea";
import { InputNumber } from "primereact/inputnumber";
import { Calendar } from "primereact/calendar";
import { useForm, Controller, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { formSchemas } from "../../schema/form.schema";
import { Button } from "primereact/button";


// Map form configuration labels to schema field names
const getFieldName = (label: string, processType?: string): string => {
    const labelToNameMap: Record<string, Record<string, string>> = {
        start: {
            "Title": "title",
            "Metadata": "metadata",
        },
        task: {
            "Title": "title",
            "Description": "description",
            "Assignee": "assignee",
            "Due Date": "dueDate",
            "Metadata": "metadata",
        },
        approval: {
            "Title": "title",
            "Approval Role": "approvalRole",
            "Auto Approve Threshold": "autoApproveThreshold",
        },
        automated: {
            "Title": "title",
            "Action": "action",
        },
        end: {
            "End Message": "title",
            "Summary Flag": "summary",
        },
    };
    
    return processType && labelToNameMap[processType]?.[label] 
        ? labelToNameMap[processType][label] 
        : label.toLowerCase().replace(/\s+/g, "");
};

const FormRenderer = ({ field, control, errors, onFieldChange, processType }: { field: any, control: any, errors: any, onFieldChange?: (fieldName: string, value: any) => void, processType?: string }) => {
    const fieldName = getFieldName(field.label, processType);
    const fieldError = errors[fieldName];
    
    switch (field.type) {
        case "input":
            return (
                <div className="w-full">
                    <Controller
                        name={fieldName}
                        control={control}
                        render={({ field: formField }) => (
                            <InputText
                                {...formField}
                                placeholder={field.placeholder}
                                className={fieldError ? "p-invalid w-full" : "w-full"}
                                onChange={(e) => {
                                    formField.onChange(e);
                                    onFieldChange?.(fieldName, e.target.value);
                                }}
                            />
                        )}
                    />
                    {fieldError && (
                        <small className="p-error mt-1 block">{fieldError.message}</small>
                    )}
                </div>
            );
        case "select":
            return (
                <div className="w-full">
                    <Controller
                        name={fieldName}
                        control={control}
                        render={({ field: formField }) => (
                            <Dropdown
                                {...formField}
                                options={field.options}
                                placeholder={field.placeholder}
                                className={fieldError ? "p-invalid w-full" : "w-full"}
                                onChange={(e) => {
                                    formField.onChange(e);
                                    onFieldChange?.(fieldName, e.value);
                                }}
                            />
                        )}
                    />
                    {fieldError && (
                        <small className="p-error mt-1 block">{fieldError.message}</small>
                    )}
                </div>
            );
        case "checkbox":
            return (
                <div className="w-full">
                    <Controller
                        name={fieldName}
                        control={control}
                        render={({ field: formField }) => (
                            <Checkbox
                                {...formField}
                                checked={formField.value || false}
                                className={fieldError ? "p-invalid" : ""}
                                onChange={(e) => {
                                    formField.onChange(e);
                                    onFieldChange?.(fieldName, e.checked);
                                }}
                            />
                        )}
                    />
                    {fieldError && (
                        <small className="p-error mt-1 block">{fieldError.message}</small>
                    )}
                </div>
            );
        case "textarea":
            return (
                <div className="w-full">
                    <Controller
                        name={fieldName}
                        control={control}
                        render={({ field: formField }) => (
                            <InputTextarea
                                {...formField}
                                placeholder={field.placeholder}
                                className={fieldError ? "p-invalid w-full" : "w-full"}
                                rows={4}
                                onChange={(e) => {
                                    formField.onChange(e);
                                    onFieldChange?.(fieldName, e.target.value);
                                }}
                            />
                        )}
                    />
                    {fieldError && (
                        <small className="p-error mt-1 block">{fieldError.message}</small>
                    )}
                </div>
            );
        case "number":
            return (
                <div className="w-full">
                    <Controller
                        name={fieldName}
                        control={control}
                        render={({ field: formField }) => (
                            <InputNumber
                                {...formField}
                                placeholder={field.placeholder}
                                className={fieldError ? "p-invalid w-full" : "w-full"}
                                onValueChange={(e) => {
                                    formField.onChange(e.value);
                                    onFieldChange?.(fieldName, e.value);
                                }}
                            />
                        )}
                    />
                    {fieldError && (
                        <small className="p-error mt-1 block">{fieldError.message}</small>
                    )}
                </div>
            );
        case "date":
            return (
                <div className="w-full">
                    <Controller
                        name={fieldName}
                        control={control}
                        render={({ field: formField }) => (
                            <Calendar
                                {...formField}
                                value={formField.value ? new Date(formField.value) : null}
                                onChange={(e) => {
                                    formField.onChange(e.value);
                                    onFieldChange?.(fieldName, e.value);
                                }}
                                placeholder={field.placeholder}
                                className={fieldError ? "p-invalid w-full" : "w-full"}
                                showIcon
                                dateFormat="yy-mm-dd"
                            />
                        )}
                    />
                    {fieldError && (
                        <small className="p-error mt-1 block">{fieldError.message}</small>
                    )}
                </div>
            );
        case "key-value":
            return (
                <KeyValueField
                    fieldName={fieldName}
                    control={control}
                    errors={errors}
                />
            );
        default:
            return null;
    }
}

// Key-Value Field Component using useFieldArray
const KeyValueField = ({ 
    fieldName, 
    control, 
    errors
}: { 
    fieldName: string; 
    control: any; 
    errors: any;
}) => {
    const { fields, append, remove } = useFieldArray({
        control,
        name: fieldName,
    });

    const fieldError = errors[fieldName];

    const handleAdd = () => {
        append({ key: "", value: "" });
    };

    const handleRemove = (index: number) => {
        remove(index);
    };

    return (
        <div className="w-full">
            <div className="space-y-3">
                {fields.map((field, index) => {
                    const keyError = errors[fieldName]?.[index]?.key;
                    const valueError = errors[fieldName]?.[index]?.value;
                    
                    return (
                        <div key={field.id} className="flex gap-2 items-start">
                            <div className="flex-1">
                                <Controller
                                    name={`${fieldName}.${index}.key`}
                                    control={control}
                                    render={({ field: formField }) => (
                                        <InputText
                                            {...formField}
                                            placeholder="Key"
                                            className={keyError ? "p-invalid w-full" : "w-full"}
                                        />
                                    )}
                                />
                                {keyError && (
                                    <small className="p-error mt-1 block">{keyError.message}</small>
                                )}
                            </div>
                            <div className="flex-1">
                                <Controller
                                    name={`${fieldName}.${index}.value`}
                                    control={control}
                                    render={({ field: formField }) => (
                                        <InputText
                                            {...formField}
                                            placeholder="Value"
                                            className={valueError ? "p-invalid w-full" : "w-full"}
                                        />
                                    )}
                                />
                                {valueError && (
                                    <small className="p-error mt-1 block">{valueError.message}</small>
                                )}
                            </div>
                            <Button
                                type="button"
                                icon="pi pi-trash"
                                severity="danger"
                                onClick={() => handleRemove(index)}
                                className="mt-1"
                            />
                        </div>
                    );
                })}
            </div>
            <Button
                type="button"
                label="Add Key-Value Pair"
                icon="pi pi-plus"
                onClick={handleAdd}
                className="mt-3!"
                size="small"
            />
            {fieldError && typeof fieldError === 'object' && !Array.isArray(fieldError) && fieldError.message && (
                <small className="p-error mt-1 block">{fieldError.message}</small>
            )}
        </div>
    );
}

const ConfigurationSidebar = ({ formData, setFormData }: { formData: any, setFormData: any }) => {
    const { selectedNode, setSelectedNode } = useFlowCanvasStore();

    const reactflow = useReactFlow();
    const node: Node | undefined = selectedNode ? reactflow.getNode(selectedNode) : undefined;

    const [formConfiguration, setFormConfiguration] = useState<any>(null);

    // Get form schema or use empty schema as fallback
    const processType = node?.data?.processType as keyof typeof formSchemas | undefined;
    const formSchema = processType && formSchemas[processType] 
        ? formSchemas[processType] 
        : undefined;
    
    const form = useForm({
        mode: "onChange",
        resolver: formSchema ? zodResolver(formSchema) : undefined,
        defaultValues: selectedNode ? (formData[selectedNode as string] || {}) : {},
        reValidateMode: "onChange", // Re-validate on change
        shouldFocusError: true, // Focus first error field
    });

    const { control, formState: { errors }, getValues } = form;
    
    // Handle individual field changes to update formData
    // fieldName here is already the schema field name (from getFieldName)
    const handleFieldChange = (fieldName: string, value: any) => {
        if (selectedNode) {
            const currentValues = getValues();
            setFormData((prev: any) => ({
                ...prev,
                [selectedNode]: {
                    ...currentValues,
                    [fieldName]: value
                }
            }));
        }
    };

    useEffect(() => {
        if (selectedNode) {
            if (!node) {
                setSelectedNode(null);
                toast.error("Node not found");
                return;
            }
            setFormConfiguration(formConfigurations[node.data.processType as keyof typeof formConfigurations]);
        } else {
            setFormConfiguration(null);
        }
    }, [selectedNode, node, setSelectedNode]);

    // Separate effect to reset form when selectedNode or formSchema changes
    useEffect(() => {
        if (selectedNode && formSchema) {
            // Get the current formData for this specific node
            const nodeFormData = formData[selectedNode as string];
            
            // Convert formData keys from labels to schema field names if needed
            const convertedFormData: any = {};
            if (nodeFormData) {
                const formConfig = formConfigurations[processType as keyof typeof formConfigurations] || [];
                formConfig.forEach((fieldConfig: any) => {
                    const schemaFieldName = getFieldName(fieldConfig.label, processType);
                    // Check if data exists with label name or schema name
                    if (nodeFormData[schemaFieldName] !== undefined) {
                        convertedFormData[schemaFieldName] = nodeFormData[schemaFieldName];
                    } else if (nodeFormData[fieldConfig.label] !== undefined) {
                        convertedFormData[schemaFieldName] = nodeFormData[fieldConfig.label];
                    }
                });
            }
            
            
            // Reset form with node-specific data, or empty object if no data exists
            form.reset(convertedFormData, { 
                keepDefaultValues: false,
                keepValues: false,
                keepDirty: false,
                keepErrors: false,
                keepIsSubmitted: false,
                keepTouched: false,
                keepIsValid: false,
                keepSubmitCount: false
            });
        } else {
            // Clear form when no node is selected
            form.reset({}, {
                keepDefaultValues: false,
                keepValues: false
            });
        }
    }, [selectedNode, formSchema, processType, form]);

    

    const handleSidebarHide = () => {
        // Save form data before closing
        if (selectedNode) {
            const currentValues = getValues();
            if (Object.keys(currentValues).length > 0) {
                setFormData((prev: any) => ({
                    ...prev,
                    [selectedNode]: currentValues
                }));
            }
        }
        setSelectedNode(null);
    };

    return (
        <Sidebar visible={selectedNode !== null} onHide={handleSidebarHide} position="right">
            {formConfiguration && formConfiguration.map((field: any) => (
                <div key={field.label} className="mb-4">
                    <label htmlFor={field.label} className="block mb-2 font-medium">
                        {field.label}
                        {field.required && <span className="text-red-500 ml-1">*</span>}
                    </label>
                    <FormRenderer field={field} control={control} errors={errors} onFieldChange={handleFieldChange} processType={processType} />
                </div>
            ))}
        </Sidebar>
    )
}

export default ConfigurationSidebar