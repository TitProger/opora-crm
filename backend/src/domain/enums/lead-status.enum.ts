export enum LeadStatus {
    NEW = 'NEW',
    IN_PROGRESS = 'IN_PROGRESS',
    SUCCESS = 'SUCCESS',
    REJECTED = 'REJECTED',
}

export const LEAD_STATUSES = Object.values(LeadStatus);

export function isLeadStatus(value: unknown): value is LeadStatus {
    return typeof value === 'string' && LEAD_STATUSES.includes(value as LeadStatus);
}
