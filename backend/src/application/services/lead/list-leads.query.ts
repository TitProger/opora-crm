import { LeadStatus } from '../../../domain/enums/lead-status.enum';
import { ListQuery } from '../../common/list-query';

export type ListLeadsQuery = ListQuery & {
    name?: string;
    phone?: string;
    comment?: string;
    source?: string;
    status?: LeadStatus;
};
