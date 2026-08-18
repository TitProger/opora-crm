import { Module } from '@nestjs/common';

import { InfrastructureModule } from '../infrastructure/infrastructure.module';
import { LeadService } from './services/lead/lead.service';

@Module({
    imports: [InfrastructureModule],
    providers: [LeadService],
    exports: [LeadService],
})
export class ApplicationModule {}
