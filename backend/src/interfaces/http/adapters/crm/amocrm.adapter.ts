import { BadRequestAppException } from '../../../../common/exceptions/bad-request.exception';
import { stripPhoneFormatting } from '../../../../application/common/lead-fields';
import { AppErrors } from '../../../../application/errors';
import { CreateLeadInput } from '../../../../application/services/lead/input/create-lead.input';
import { LeadDto } from '../../dto/lead.dto';
import { AMO_TO_STATUS, CrmLeadAdapter, STATUS_TO_AMO } from './crm-adapter.types';

type AmoCustomField = {
    field_code?: string;
    field_id?: number;
    values?: Array<{ value?: string }>;
};

type AmoLead = {
    name?: string;
    price?: number;
    status_id?: number | string;
    pipeline_id?: number;
    custom_fields_values?: AmoCustomField[];
    _embedded?: {
        contacts?: Array<{
            name?: string;
            first_name?: string;
            last_name?: string;
            custom_fields_values?: AmoCustomField[];
        }>;
    };
};

/**
 * amoCRM / Kommo API v4: POST /api/v4/leads, GET /api/v4/leads.
 * @see https://www.amocrm.ru/developers/content/crm_platform/leads-api
 */
export class AmoCrmLeadAdapter implements CrmLeadAdapter {
    readonly provider = 'amocrm' as const;
    readonly defaultSource = 'amocrm';

    toCreateInput(payload: unknown): CreateLeadInput {
        const raw = Array.isArray(payload) ? payload[0] : payload;
        const lead = raw as AmoLead;
        const contact = lead._embedded?.contacts?.[0];
        const name = contact?.name
            || [contact?.first_name, contact?.last_name].filter(Boolean).join(' ').trim()
            || lead.name?.trim();
        const rawPhone = this.readCustom(lead.custom_fields_values, 'PHONE')
            || this.readCustom(contact?.custom_fields_values, 'PHONE');
        const phone = rawPhone ? stripPhoneFormatting(rawPhone) : '';

        if (!name || !phone) {
            throw new BadRequestAppException(AppErrors.lead.invalidCrmPayload.message, {
                code: AppErrors.lead.invalidCrmPayload.code,
                details: { required: ['name или _embedded.contacts[0].name', 'custom_fields_values PHONE'] },
            });
        }

        const statusRaw = String(lead.status_id ?? 'new');

        return {
            name,
            phone,
            comment: this.readCustom(lead.custom_fields_values, 'COMMENT') ?? lead.name ?? null,
            source: this.readCustom(lead.custom_fields_values, 'SOURCE') || this.defaultSource,
            status: AMO_TO_STATUS[statusRaw],
        };
    }

    toExternalLead(lead: LeadDto) {
        return {
            id: lead.id,
            name: lead.name,
            status_id: STATUS_TO_AMO[lead.status],
            created_at: Math.floor(new Date(lead.createdAt).getTime() / 1000),
            updated_at: Math.floor(new Date(lead.updatedAt).getTime() / 1000),
            custom_fields_values: [
                { field_code: 'PHONE', values: [{ value: lead.phone }] },
                { field_code: 'COMMENT', values: [{ value: lead.comment ?? '' }] },
                { field_code: 'SOURCE', values: [{ value: lead.source }] },
            ],
            _embedded: {
                contacts: [{ name: lead.name, custom_fields_values: [{ field_code: 'PHONE', values: [{ value: lead.phone }] }] }],
            },
        };
    }

    toExternalList(leads: LeadDto[]) {
        return {
            _page: 1,
            _links: { self: { href: '/api/v4/leads' } },
            _embedded: {
                leads: leads.map((lead) => this.toExternalLead(lead)),
            },
        };
    }

    private readCustom(fields: AmoCustomField[] | undefined, code: string): string | undefined {
        const value = fields?.find((field) => field.field_code === code)?.values?.[0]?.value?.trim();

        return value || undefined;
    }
}
