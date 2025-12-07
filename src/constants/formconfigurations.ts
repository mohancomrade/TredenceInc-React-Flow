import { CardTypeEnum } from "../types/sidebar.types";

export const formConfigurations = {
    [CardTypeEnum.START]: [
        {
            label: "Title",
            type: "input",
            placeholder: "Enter the title",
            required: true,
        },
        {
            label: "Metadata",
            type: "key-value",
            placeholder: "Enter the description",
            required: false,
        }
    ],
    [CardTypeEnum.TASK]: [
        {
            label: "Title",
            type: "input",
            placeholder: "Enter the title",
            required: true,
        },
        {
            label: "Description",
            type: "textarea",
            placeholder: "Enter the description",
            required: false,
        },
        {
            label: "Assignee",
            type: "input",
            placeholder: "Enter the assignee",
            required: true,
        },
        {
            label: "Due Date",
            type: "date",
            placeholder: "Select the due date",
            required: true,
        },
        {
            label: "Metadata",
            type: "key-value",
            placeholder: "Enter the description",
            required: false,
        }
    ],
    [CardTypeEnum.APPROVAL]: [
        {
            label: "Title",
            type: "input",
            placeholder: "Enter the title",
            required: true,
        },
        {
            label: "Approval Role",
            type: "select",
            placeholder: "Select the approval role",
            required: true,
            options: [
                { label: "Manager", value: "manager" },
                { label: "HRBP", value: "hrbp" },
                { label: "Director", value: "director" },
            ],
        },
        {
            label: "Auto Approve Threshold",
            type: "number",
            placeholder: "Enter the auto approve threshold",
            required: true,
        },
    ],
    [CardTypeEnum.AUTOMATED]: [
        {
            label: "Title",
            type: "input",
            placeholder: "Enter the title",
            required: true,
        },
        {
            label: "Action",
            type: "select",
            placeholder: "Select the action",
            required: true,
            options: [
                { label: "Send Email", value: "send_email" },
                { label: "Send SMS", value: "send_sms" },
                { label: "Send Push Notification", value: "send_push_notification" },
                { label: "Send Slack Notification", value: "send_slack_notification" },
                { label: "Send Microsoft Teams Notification", value: "send_microsoft_teams_notification" }
            ],
        }
    ],
    [CardTypeEnum.END]: [
        {
            label: "End Message",
            type: "textarea",
            placeholder: "Enter the end message",
            required: true,
        },
        {
            label: "Summary Flag",
            type: "checkbox",
            placeholder: "Include in summary",
            required: true,
        }
    ],
}