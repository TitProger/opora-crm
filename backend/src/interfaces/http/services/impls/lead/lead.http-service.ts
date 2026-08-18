import { Injectable } from '@nestjs/common';

import { LeadService } from '../../../../../application/services/lead/lead.service';
import type { ListLeadsQuery } from '../../../../../application/services/lead/list-leads.query';
import { LeadEntity } from '../../../../../domain/entities/lead/lead.entity';
import { LeadDto, CreateLeadRequest, UpdateLeadRequest } from '../../../dto/lead.dto';
import { LeadMapper } from '../../../mappers/lead/lead.mapper';
import { ServiceResult } from '../../../common/service-result.interface';
import { CrudHttpServiceImpl } from '../common/crud.http-service';

@Injectable()
export class LeadHttpService extends CrudHttpServiceImpl<
    LeadEntity,
    LeadDto,
    ListLeadsQuery,
    LeadService,
    CreateLeadRequest,
    UpdateLeadRequest
> {
    constructor(service: LeadService, mapper: LeadMapper) {
        super(service, mapper);
    }

    async counts(): Promise<ServiceResult<Record<string, number>>> {
        const data = await this.service.countByStatus();

        return { data };
    }
}
