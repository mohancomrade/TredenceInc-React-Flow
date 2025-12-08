import z from "zod";
import { CardTypeEnum } from "../types/sidebar.types";

export const metadataSchema = z.object({
    key: z.string().min(1, "Key is required"),
    value: z.string().min(1, "Value is required"),
});

export const startFormSchema = z.object({
    title: z.string().min(1, "Title is required"),
    metadata: metadataSchema.array().optional(),
});

export const taskFormSchema = z.object({
    title: z.string().min(1, "Title is required"),
    description: z.string().min(1, "Description is required"),
    assignee: z.string().min(1, "Assignee is required"),
    dueDate: z.date().min(new Date(), "Due date must be in the future"),
    metadata: metadataSchema.array().optional(),
});

export const approvalFormSchema = z.object({
    title: z.string().min(1, "Title is required"),
    approvalRole: z.enum(["manager", "hrbp", "director"]),
    autoApproveThreshold: z.preprocess(
        (val) => {
            if (val === null || val === undefined || val === "") return undefined;
            const num = typeof val === "object" && val !== null && "value" in val ? val.value : val;
            if (num === null || num === undefined || num === "") return undefined;
            const converted = Number(num);
            return isNaN(converted) ? undefined : converted;
        },
        z.number().min(1, "Auto approve threshold must be at least 1")
    ),
});

export const automationFormSchema = z.object({
    title: z.string().min(1, "Title is required"),
    action: z.enum(["send_email", "send_sms", "send_push_notification", "send_slack_notification", "send_microsoft_teams_notification"]),
});

export const endFormSchema = z.object({
    title: z.string().min(1, "Title is required"),
    summary: z.boolean().default(false),
});

export const formSchemas = {
    [CardTypeEnum.START]: startFormSchema,
    [CardTypeEnum.TASK]: taskFormSchema,
    [CardTypeEnum.APPROVAL]: approvalFormSchema,
    [CardTypeEnum.AUTOMATED]: automationFormSchema,
    [CardTypeEnum.END]: endFormSchema,
};