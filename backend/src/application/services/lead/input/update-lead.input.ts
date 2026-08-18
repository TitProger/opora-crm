import { LeadStatus } from '../../../../domain/enums/lead-status.enum';

export type UpdateLeadInput = {
    name?: string;
    phone?: string;
    comment?: string | null;
    source?: string;
    status?: LeadStatus;
};
