import { Module } from '@nestjs/common';

import { ApplicationModule } from './application/application.module';
import { InfrastructureModule } from './infrastructure/infrastructure.module';
import { InterfacesModule } from './interfaces/interfaces.module';

@Module({
    imports: [InfrastructureModule, ApplicationModule, InterfacesModule],
})
export class AppModule {}
