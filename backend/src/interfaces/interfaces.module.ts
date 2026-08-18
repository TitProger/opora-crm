import { Module } from '@nestjs/common';
import { APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core';

import { ApplicationModule } from '../application/application.module';
import { ApiExceptionFilter } from './http/filters/api-exception.filter';
import { ApiResponseInterceptor } from './http/interceptors/api-response.interceptor';
import { LeadMapper } from './http/mappers/lead/lead.mapper';
import { LeadHttpService } from './http/services/impls/lead/lead.http-service';
import { CrmHttpService } from './http/services/impls/crm/crm.http-service';
import { LeadController } from './http/controllers/lead/lead.controller';
import { CrmController } from './http/controllers/crm/crm.controller';
import { HealthController } from './http/controllers/health/health.controller';

@Module({
    imports: [ApplicationModule],
    controllers: [HealthController, LeadController, CrmController],
    providers: [
        LeadMapper,
        LeadHttpService,
        CrmHttpService,
        { provide: APP_INTERCEPTOR, useClass: ApiResponseInterceptor },
        { provide: APP_FILTER, useClass: ApiExceptionFilter },
    ],
})
export class InterfacesModule {}
