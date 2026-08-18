import { LeadStatus } from '../../../../domain/enums/lead-status.enum';
import { CreateLeadInput } from '../../../../application/services/lead/input/create-lead.input';
import { LeadDto } from '../../dto/lead.dto';

export type CrmProvider = 'bitrix24' | 'amocrm' | 'hubspot';

export const CRM_PROVIDERS: CrmProvider[] = ['bitrix24', 'amocrm', 'hubspot'];

export function isCrmProvider(value: string): value is CrmProvider {
    return CRM_PROVIDERS.includes(value as CrmProvider);
}

export interface CrmLeadAdapter {
    readonly provider: CrmProvider;
    readonly defaultSource: string;
    toCreateInput(payload: unknown): CreateLeadInput;
    toExternalLead(lead: LeadDto): unknown;
    toExternalList(leads: LeadDto[]): unknown;
}

export const STATUS_TO_BITRIX: Record<LeadStatus, string> = {
    [LeadStatus.NEW]: 'NEW',
    [LeadStatus.IN_PROGRESS]: 'IN_PROCESS',
    [LeadStatus.SUCCESS]: 'CONVERTED',
    [LeadStatus.REJECTED]: 'JUNK',
};

export const BITRIX_TO_STATUS: Record<string, LeadStatus> = {
    NEW: LeadStatus.NEW,
    IN_PROCESS: LeadStatus.IN_PROGRESS,
    PROCESSED: LeadStatus.IN_PROGRESS,
    CONVERTED: LeadStatus.SUCCESS,
    JUNK: LeadStatus.REJECTED,
};

export const STATUS_TO_AMO: Record<LeadStatus, string> = {
    [LeadStatus.NEW]: 'new',
    [LeadStatus.IN_PROGRESS]: 'in_progress',
    [LeadStatus.SUCCESS]: 'success',
    [LeadStatus.REJECTED]: 'lost',
};

export const AMO_TO_STATUS: Record<string, LeadStatus> = {
    new: LeadStatus.NEW,
    in_progress: LeadStatus.IN_PROGRESS,
    success: LeadStatus.SUCCESS,
    won: LeadStatus.SUCCESS,
    lost: LeadStatus.REJECTED,
};

export const STATUS_TO_HUBSPOT: Record<LeadStatus, string> = {
    [LeadStatus.NEW]: 'NEW',
    [LeadStatus.IN_PROGRESS]: 'IN_PROGRESS',
    [LeadStatus.SUCCESS]: 'CLOSED_WON',
    [LeadStatus.REJECTED]: 'UNQUALIFIED',
};

export const HUBSPOT_TO_STATUS: Record<string, LeadStatus> = {
    NEW: LeadStatus.NEW,
    OPEN: LeadStatus.NEW,
    IN_PROGRESS: LeadStatus.IN_PROGRESS,
    OPENDEAL: LeadStatus.IN_PROGRESS,
    CLOSED_WON: LeadStatus.SUCCESS,
    CONNECTED: LeadStatus.SUCCESS,
    UNQUALIFIED: LeadStatus.REJECTED,
};
