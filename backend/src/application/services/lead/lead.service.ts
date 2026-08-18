import { FilterQuery } from '@mikro-orm/core';
import { Inject, Injectable } from '@nestjs/common';

import { parseLeadComment, parseLeadName, parseLeadPhone, parseLeadSource } from '../../common/lead-fields';
import { AppErrors } from '../../errors';
import { BadRequestAppException } from '../../../common/exceptions/bad-request.exception';
import { LeadStatus, isLeadStatus } from '../../../domain/enums/lead-status.enum';
import { LeadEntity } from '../../../domain/entities/lead/lead.entity';
import { LeadRepository } from '../../../domain/repositories/lead/lead.repository';
import { REPOSITORY_TOKENS } from '../../../domain/repositories/repository.tokens';
import { CrudServiceErrors, PersistOptions } from '../contracts/common/crud.service';
import { CrudServiceImpl } from '../impls/common/crud/crud.service.impl';
import { CreateLeadInput } from './input/create-lead.input';
import { UpdateLeadInput } from './input/update-lead.input';
import { ListLeadsQuery } from './list-leads.query';

@Injectable()
export class LeadService extends CrudServiceImpl<
    LeadEntity,
    LeadRepository,
    ListLeadsQuery,
    CreateLeadInput,
    UpdateLeadInput
> {
    protected override readonly errors: CrudServiceErrors = {
        notFound: AppErrors.lead.notFound,
    };

    constructor(
        @Inject(REPOSITORY_TOKENS.LEAD_REPOSITORY)
        repository: LeadRepository,
    ) {
        super(repository);
    }

    override async create(dto: CreateLeadInput, options?: PersistOptions): Promise<LeadEntity> {
        const input = this.normalizeCreate(dto);
        const { em, shouldFlush } = this.resolvePersistOptions(options);
        const entity = em.create(LeadEntity, input);

        em.persist(entity);

        if (shouldFlush) {
            await em.flush();
        }

        return entity;
    }

    override async update(id: string, dto: UpdateLeadInput, options?: PersistOptions): Promise<LeadEntity> {
        const { em, shouldFlush } = this.resolvePersistOptions(options);
        const entity = await this.getById(id, { em });
        const patch = this.normalizeUpdate(dto);

        em.assign(entity, patch);
        em.persist(entity);

        if (shouldFlush) {
            await em.flush();
        }

        return entity;
    }

    protected override async applyPatchDto(entity: LeadEntity, dto: UpdateLeadInput): Promise<void> {
        const patch = this.normalizeUpdate(dto);

        Object.assign(entity, patch);
    }

    async countByStatus(): Promise<Record<LeadStatus | 'total', number>> {
        const counts = {
            [LeadStatus.NEW]: 0,
            [LeadStatus.IN_PROGRESS]: 0,
            [LeadStatus.SUCCESS]: 0,
            [LeadStatus.REJECTED]: 0,
            total: 0,
        };

        for (const status of Object.values(LeadStatus)) {
            const total = await this.repository.getCountByFilter({ status });
            counts[status] = total;
            counts.total += total;
        }

        return counts;
    }

    protected override buildListWhere(query: ListLeadsQuery): FilterQuery<LeadEntity> {
        const where: FilterQuery<LeadEntity> = {};

        if (query.status) {
            if (!isLeadStatus(query.status)) {
                throw new BadRequestAppException(AppErrors.lead.invalidStatus.message, {
                    code: AppErrors.lead.invalidStatus.code,
                    details: { status: query.status },
                });
            }

            where.status = query.status;
        }

        if (query.name?.trim()) {
            where.name = { $ilike: `%${query.name.trim()}%` };
        }

        if (query.phone?.trim()) {
            where.phone = { $ilike: `%${query.phone.trim()}%` };
        }

        if (query.comment?.trim()) {
            where.comment = { $ilike: `%${query.comment.trim()}%` };
        }

        if (query.source?.trim()) {
            where.source = { $ilike: `%${query.source.trim()}%` };
        }

        return where;
    }

    private normalizeCreate(dto: CreateLeadInput): CreateLeadInput {
        const status = dto.status ?? LeadStatus.NEW;

        if (!isLeadStatus(status)) {
            throw new BadRequestAppException(AppErrors.lead.invalidStatus.message, {
                code: AppErrors.lead.invalidStatus.code,
                details: { status },
            });
        }

        return {
            name: parseLeadName(dto.name),
            phone: parseLeadPhone(dto.phone),
            source: parseLeadSource(dto.source),
            comment: parseLeadComment(dto.comment),
            status,
        };
    }

    private normalizeUpdate(dto: UpdateLeadInput): UpdateLeadInput {
        const patch: UpdateLeadInput = {};

        if (dto.name !== undefined) {
            patch.name = parseLeadName(dto.name);
        }

        if (dto.phone !== undefined) {
            patch.phone = parseLeadPhone(dto.phone);
        }

        if (dto.source !== undefined) {
            patch.source = parseLeadSource(dto.source);
        }

        if (dto.comment !== undefined) {
            patch.comment = parseLeadComment(dto.comment);
        }

        if (dto.status !== undefined) {
            if (!isLeadStatus(dto.status)) {
                throw new BadRequestAppException(AppErrors.lead.invalidStatus.message, {
                    code: AppErrors.lead.invalidStatus.code,
                    details: { status: dto.status },
                });
            }

            patch.status = dto.status;
        }

        return patch;
    }
}
