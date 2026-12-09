export const PROJECT_ROLES = ["Heading", "Body", "Accent", "Logo", "UI", "Other"] as const;
export type ProjectRole = (typeof PROJECT_ROLES)[number];
