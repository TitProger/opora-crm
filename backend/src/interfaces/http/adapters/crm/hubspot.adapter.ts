import { BadRequestAppException } from '../../../../common/exceptions/bad-request.exception';
import { stripPhoneFormatting } from '../../../../application/common/lead-fields';
import { AppErrors } from '../../../../application/errors';
import { CreateLeadInput } from '../../../../application/services/lead/input/create-lead.input';
import { LeadDto } from '../../dto/lead.dto';
import { CrmLeadAdapter, HUBSPOT_TO_STATUS, STATUS_TO_HUBSPOT } from './crm-adapter.types';

type HubSpotProperties = {
    firstname?: string;
    lastname?: string;
    phone?: string;
    mobilephone?: string;
    message?: string;
    hs_lead_status?: string;
    hs_analytics_source?: string;
};

/**
 * HubSpot CRM API v3: POST /crm/v3/objects/contacts, GET /crm/v3/objects/contacts.
 * @see https://developers.hubspot.com/docs/api-reference/legacy/crm/objects/contacts/guide
 */
export class HubSpotLeadAdapter implements CrmLeadAdapter {
    readonly provider = 'hubspot' as const;
    readonly defaultSource = 'hubspot';

    toCreateInput(payload: unknown): CreateLeadInput {
        const body = payload as { properties?: HubSpotProperties } & HubSpotProperties;
        const properties = body.properties ?? body;
        const name = [properties.firstname, properties.lastname].filter(Boolean).join(' ').trim();
        const rawPhone = properties.phone?.trim() || properties.mobilephone?.trim();
        const phone = rawPhone ? stripPhoneFormatting(rawPhone) : '';

        if (!name || !phone) {
            throw new BadRequestAppException(AppErrors.lead.invalidCrmPayload.message, {
                code: AppErrors.lead.invalidCrmPayload.code,
                details: { required: ['properties.firstname', 'properties.phone'] },
            });
        }

        return {
            name,
            phone,
            comment: properties.message ?? null,
            source: properties.hs_analytics_source || this.defaultSource,
            status: properties.hs_lead_status ? HUBSPOT_TO_STATUS[properties.hs_lead_status] : undefined,
        };
    }

    toExternalLead(lead: LeadDto) {
        const [firstname, ...rest] = lead.name.split(' ');

        return {
            id: lead.id,
            properties: {
                firstname,
                lastname: rest.join(' '),
                phone: lead.phone,
                message: lead.comment ?? '',
                hs_lead_status: STATUS_TO_HUBSPOT[lead.status],
                hs_analytics_source: lead.source,
                createdate: lead.createdAt,
                lastmodifieddate: lead.updatedAt,
            },
            createdAt: lead.createdAt,
            updatedAt: lead.updatedAt,
        };
    }

    toExternalList(leads: LeadDto[]) {
        return {
            results: leads.map((lead) => this.toExternalLead(lead)),
            paging: { next: { after: '0' } },
        };
    }
}
