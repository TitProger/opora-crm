import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@mikro-orm/nestjs';

import { LeadEntity } from '../../../../../domain/entities/lead/lead.entity';
import { LeadRepository as LeadRepositoryPort } from '../../../../../domain/repositories/lead/lead.repository';
import { BaseRepositoryImpl } from '../common/base.repository.impl';

@Injectable()
export class LeadRepository extends BaseRepositoryImpl<LeadEntity> implements LeadRepositoryPort {
    constructor(
        @InjectRepository(LeadEntity)
        repository: BaseRepositoryImpl<LeadEntity>,
    ) {
        super(repository.getEntityManager(), LeadEntity);
    }
}
