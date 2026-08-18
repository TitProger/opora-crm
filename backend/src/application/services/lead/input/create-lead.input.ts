import { LeadStatus } from '../../../../domain/enums/lead-status.enum';

export type CreateLeadInput = {
    name: string;
    phone: string;
    comment?: string | null;
    source: string;
    status?: LeadStatus;
};
