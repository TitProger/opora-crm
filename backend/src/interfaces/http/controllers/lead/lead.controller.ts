import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post, Put, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';

import type { ListLeadsQuery } from '../../../../application/services/lead/list-leads.query';
import type { CreateLeadRequest, UpdateLeadRequest } from '../../dto/lead.dto';
import { LeadHttpService } from '../../services/impls/lead/lead.http-service';

@ApiTags('leads')
@Controller('leads')
export class LeadController {
    constructor(private readonly httpService: LeadHttpService) {}

    @Get('counts')
    @ApiOperation({ summary: 'Счётчики заявок по статусам' })
    counts() {
        return this.httpService.counts();
    }

    @Get()
    @ApiOperation({ summary: 'Список заявок (page, limit, offset, sort, фильтры по полям)' })
    list(@Query() query: ListLeadsQuery) {
        return this.httpService.list(query);
    }

    @Get(':id')
    @ApiOperation({ summary: 'Заявка по id' })
    getById(@Param('id', ParseUUIDPipe) id: string) {
        return this.httpService.getById(id);
    }

    @Post()
    @ApiOperation({ summary: 'Создать заявку' })
    create(@Body() dto: CreateLeadRequest) {
        return this.httpService.create(dto);
    }

    @Put(':id')
    @ApiOperation({ summary: 'Полное обновление заявки' })
    update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateLeadRequest) {
        return this.httpService.update(id, dto);
    }

    @Patch(':id')
    @ApiOperation({ summary: 'Частичное обновление заявки (в т.ч. статус)' })
    patch(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateLeadRequest) {
        return this.httpService.patch(id, dto);
    }

    @Delete(':id')
    @ApiOperation({ summary: 'Удалить заявку' })
    delete(@Param('id', ParseUUIDPipe) id: string) {
        return this.httpService.delete(id);
    }
}
