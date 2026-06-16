import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DrizzleModule } from '@cqrs/db-lib';
import { UserModule } from './user/user.module';
import { EventStoreModule } from '@cqrs/cqrs-lib';
import { DiscoveryModule } from '@nestjs/core';
import { GlobalEventSubscriptionModule } from './global-event-subscription.module';

@Module({
  imports: [
    DrizzleModule,
    UserModule,
    EventStoreModule.forRoot(),
    DiscoveryModule,
    GlobalEventSubscriptionModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
