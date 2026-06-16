import { Global, Module } from '@nestjs/common';
import { DiscoveryModule } from '@nestjs/core';
import { GlobalEventSubscriptionService } from './global-event-subscription.service';

@Global()
@Module({
  imports: [DiscoveryModule],
  providers: [GlobalEventSubscriptionService],
  exports: [GlobalEventSubscriptionService],
})
export class GlobalEventSubscriptionModule {}


