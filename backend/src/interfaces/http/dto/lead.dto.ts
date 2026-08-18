import { LeadStatus } from '../../../domain/enums/lead-status.enum';

export type LeadDto = {
    id: string;
    name: string;
    phone: string;
    comment: string | null;
    source: string;
    status: LeadStatus;
    createdAt: string;
    updatedAt: string;
};

export type CreateLeadRequest = {
    name: string;
    phone: string;
    comment?: string | null;
    source: string;
    status?: LeadStatus;
};

export type UpdateLeadRequest = {
    name?: string;
    phone?: string;
    comment?: string | null;
    source?: string;
    status?: LeadStatus;
};
