import { BadRequestAppException } from '../../../../common/exceptions/bad-request.exception';
import { AppErrors } from '../../../../application/errors';
import { AmoCrmLeadAdapter } from './amocrm.adapter';
import { Bitrix24LeadAdapter } from './bitrix24.adapter';
import { CrmLeadAdapter, CrmProvider, isCrmProvider } from './crm-adapter.types';
import { HubSpotLeadAdapter } from './hubspot.adapter';

const adapters: Record<CrmProvider, CrmLeadAdapter> = {
    bitrix24: new Bitrix24LeadAdapter(),
    amocrm: new AmoCrmLeadAdapter(),
    hubspot: new HubSpotLeadAdapter(),
};

export function getCrmAdapter(provider: string): CrmLeadAdapter {
    if (!isCrmProvider(provider)) {
        throw new BadRequestAppException(AppErrors.lead.unknownCrmProvider.message, {
            code: AppErrors.lead.unknownCrmProvider.code,
            details: { provider, allowed: ['bitrix24', 'amocrm', 'hubspot'] },
        });
    }

    return adapters[provider];
}
