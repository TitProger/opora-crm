import { Injectable } from '@nestjs/common';

import { LeadService } from '../../../../../application/services/lead/lead.service';
import type { ListLeadsQuery } from '../../../../../application/services/lead/list-leads.query';
import { LeadMapper } from '../../../mappers/lead/lead.mapper';
import { ServiceResult } from '../../../common/service-result.interface';
import { getCrmAdapter } from '../../../adapters/crm/crm-adapter.registry';

@Injectable()
export class CrmHttpService {
    constructor(
        private readonly leadService: LeadService,
        private readonly mapper: LeadMapper,
    ) {}

    async createFromCrm(provider: string, payload: unknown): Promise<ServiceResult<unknown>> {
        const adapter = getCrmAdapter(provider);
        const input = adapter.toCreateInput(payload);
        const entity = await this.leadService.create({
            ...input,
            source: input.source || adapter.defaultSource,
        });
        const dto = this.mapper.toDto(entity);

        return { data: adapter.toExternalLead(dto) };
    }

    async listForCrm(provider: string, query: ListLeadsQuery): Promise<ServiceResult<unknown>> {
        const adapter = getCrmAdapter(provider);
        const result = await this.leadService.list(query);
        const dtos = this.mapper.toDtoList(result.items);

        return {
            data: adapter.toExternalList(dtos),
            page: {
                page: result.page,
                limit: result.limit,
                total: result.total,
            },
        };
    }
}
