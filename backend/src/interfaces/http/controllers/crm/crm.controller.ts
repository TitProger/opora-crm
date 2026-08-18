import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';

import type { ListLeadsQuery } from '../../../../application/services/lead/list-leads.query';
import { CrmHttpService } from '../../services/impls/crm/crm.http-service';

@ApiTags('crm')
@Controller('integrations/crm')
export class CrmController {
    constructor(private readonly crmHttpService: CrmHttpService) {}

    @Get(':provider/leads')
    @ApiParam({ name: 'provider', enum: ['bitrix24', 'amocrm', 'hubspot'] })
    @ApiOperation({ summary: 'Список заявок в формате выбранной CRM' })
    list(@Param('provider') provider: string, @Query() query: ListLeadsQuery) {
        return this.crmHttpService.listForCrm(provider, query);
    }

    @Post(':provider/leads')
    @ApiParam({ name: 'provider', enum: ['bitrix24', 'amocrm', 'hubspot'] })
    @ApiOperation({ summary: 'Создать заявку из payload выбранной CRM' })
    create(@Param('provider') provider: string, @Body() payload: unknown) {
        return this.crmHttpService.createFromCrm(provider, payload);
    }
}
