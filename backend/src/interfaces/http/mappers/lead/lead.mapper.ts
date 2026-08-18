import { Injectable } from '@nestjs/common';

import { LeadEntity } from '../../../../domain/entities/lead/lead.entity';
import { LeadDto } from '../../dto/lead.dto';
import { BaseEntityMapper } from '../common/base-entity.mapper';

@Injectable()
export class LeadMapper extends BaseEntityMapper<LeadEntity, LeadDto> {
    toDto(entity: LeadEntity): LeadDto {
        return {
            id: entity.id,
            name: entity.name,
            phone: entity.phone,
            comment: entity.comment,
            source: entity.source,
            status: entity.status,
            ...this.mapTimestamps(entity),
        };
    }
}
