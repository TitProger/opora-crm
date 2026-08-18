import { BadRequestAppException } from '../../../../common/exceptions/bad-request.exception';
import { stripPhoneFormatting } from '../../../../application/common/lead-fields';
import { AppErrors } from '../../../../application/errors';
import { CreateLeadInput } from '../../../../application/services/lead/input/create-lead.input';
import { LeadDto } from '../../dto/lead.dto';
import {
    BITRIX_TO_STATUS,
    CrmLeadAdapter,
    STATUS_TO_BITRIX,
} from './crm-adapter.types';

type BitrixMultifield = { VALUE?: string; VALUE_TYPE?: string };

type BitrixLeadFields = {
    TITLE?: string;
    NAME?: string;
    LAST_NAME?: string;
    SECOND_NAME?: string;
    COMMENTS?: string;
    SOURCE_ID?: string;
    SOURCE_DESCRIPTION?: string;
    STATUS_ID?: string;
    PHONE?: BitrixMultifield[];
};

/**
 * Bitrix24: crm.lead.add / crm.lead.list.
 * @see https://apidocs.bitrix24.com/api-reference/crm/leads/crm-lead-add.html
 */
export class Bitrix24LeadAdapter implements CrmLeadAdapter {
    readonly provider = 'bitrix24' as const;
    readonly defaultSource = 'bitrix24';

    toCreateInput(payload: unknown): CreateLeadInput {
        const body = payload as { fields?: BitrixLeadFields } & BitrixLeadFields;
        const fields = body.fields ?? body;
        const name = [fields.NAME, fields.SECOND_NAME, fields.LAST_NAME].filter(Boolean).join(' ').trim()
            || fields.TITLE?.trim();
        const phone = fields.PHONE?.[0]?.VALUE
            ? stripPhoneFormatting(fields.PHONE[0].VALUE)
            : '';

        if (!name || !phone) {
            throw new BadRequestAppException(AppErrors.lead.invalidCrmPayload.message, {
                code: AppErrors.lead.invalidCrmPayload.code,
                details: { required: ['fields.NAME или fields.TITLE', 'fields.PHONE[0].VALUE'] },
            });
        }

        return {
            name,
            phone,
            comment: fields.COMMENTS ?? null,
            source: fields.SOURCE_DESCRIPTION || fields.SOURCE_ID || this.defaultSource,
            status: fields.STATUS_ID ? BITRIX_TO_STATUS[fields.STATUS_ID] : undefined,
        };
    }

    toExternalLead(lead: LeadDto) {
        return {
            ID: lead.id,
            TITLE: lead.name,
            NAME: lead.name,
            PHONE: [{ VALUE: lead.phone, VALUE_TYPE: 'WORK' }],
            COMMENTS: lead.comment ?? '',
            SOURCE_ID: 'WEB',
            SOURCE_DESCRIPTION: lead.source,
            STATUS_ID: STATUS_TO_BITRIX[lead.status],
            DATE_CREATE: lead.createdAt,
            DATE_MODIFY: lead.updatedAt,
        };
    }

    toExternalList(leads: LeadDto[]) {
        return {
            result: leads.map((lead) => this.toExternalLead(lead)),
            total: leads.length,
        };
    }
}
