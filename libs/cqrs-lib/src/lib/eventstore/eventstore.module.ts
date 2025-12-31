import { DynamicModule, Global, Module } from '@nestjs/common';

import {
  defaultEventStoreConfig,
  type EventStoreConfig,
} from './eventstore.config';
import { EventStoreService } from './eventstore.service';

@Global()
@Module({})
export class EventStoreModule {
  static forRoot(config?: EventStoreConfig): DynamicModule {
    return {
      module: EventStoreModule,
      providers: [
        {
          provide: EventStoreService,
          useFactory: () => {
            const mergedConfig = { ...defaultEventStoreConfig, ...config };
            return new EventStoreService(mergedConfig);
          },
        },
      ],
      exports: [EventStoreService],
    };
  }

  static forRootAsync(options: {
    useFactory: (
      ...args: any[]
    ) => Promise<EventStoreConfig> | EventStoreConfig;
    inject?: any[];
  }): DynamicModule {
    return {
      module: EventStoreModule,
      providers: [
        {
          provide: EventStoreService,
          useFactory: async (...args: any[]) => {
            const config = await options.useFactory(...args);
            const mergedConfig = { ...defaultEventStoreConfig, ...config };
            return new EventStoreService(mergedConfig);
          },
          inject: options.inject || [],
        },
      ],
      exports: [EventStoreService],
    };
  }
}

