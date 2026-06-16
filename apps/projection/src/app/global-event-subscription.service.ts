import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { DiscoveryService, Reflector } from '@nestjs/core';
import { EventStoreService } from '@cqrs/cqrs-lib';
import { ResolvedEvent, START } from '@kurrent/kurrentdb-client';
import {
  HANDLES_EVENT_KEY,
  type HandlesEventOptions,
} from '../shared/decorators/handles-event.decorator';

type HandlerEntry = {
  instance: any;
  method: string;
  streamPrefix?: string;
};

@Injectable()
export class GlobalEventSubscriptionService implements OnModuleInit {
  private readonly logger = new Logger(GlobalEventSubscriptionService.name);
  private readonly handlerMap = new Map<string, HandlerEntry[]>();

  constructor(
    private readonly eventStoreService: EventStoreService,
    private readonly discoveryService: DiscoveryService,
    private readonly reflector: Reflector,
  ) {}

  async onModuleInit() {
    this.registerHandlers();
    await this.subscribeToAllEvents();
  }

  private registerHandlers() {
    this.handlerMap.clear();

    const providers = this.discoveryService.getProviders();
    for (const wrapper of providers) {
      const instance = wrapper.instance as Record<string, any> | undefined;
      if (!instance) continue;

      const prototype = Object.getPrototypeOf(instance);
      if (!prototype) continue;

      for (const methodName of Object.getOwnPropertyNames(prototype)) {
        if (methodName === 'constructor') continue;
        const descriptor = Object.getOwnPropertyDescriptor(prototype, methodName);
        const methodRef = descriptor?.value;
        if (typeof methodRef !== 'function') continue;

        const options = this.reflector.get<HandlesEventOptions>(
          HANDLES_EVENT_KEY,
          methodRef,
        );
        if (!options?.eventType) continue;

        const arr = this.handlerMap.get(options.eventType) ?? [];
        arr.push({
          instance,
          method: methodName,
          streamPrefix: options.streamPrefix,
        });
        this.handlerMap.set(options.eventType, arr);
      }
    }

    const totalHandlers = Array.from(this.handlerMap.values()).reduce(
      (sum, arr) => sum + arr.length,
      0,
    );
    this.logger.log(
      `Registered ${totalHandlers} event handlers for ${this.handlerMap.size} event types`,
    );
  }

  private async subscribeToAllEvents() {
    this.logger.log('Subscribing to all events from EventStoreDB...');

    const subscription = this.eventStoreService.subscribeToAll({
      fromPosition: "start",
    });

    subscription.on('data', async (resolvedEvent: ResolvedEvent) => {
      try {
        const event = resolvedEvent.event;
        if (!event) return;

        const eventType = event.type;
        const handlers = this.handlerMap.get(eventType);
        if (!handlers?.length) return;

        const streamId = event.streamId;
        for (const handler of handlers) {
          if (
            handler.streamPrefix &&
            (!streamId || !streamId.startsWith(handler.streamPrefix))
          ) {
            continue;
          }

          try {
            await Promise.resolve(handler.instance[handler.method](resolvedEvent));
          } catch (handlerError) {
            // Log the specific handler error with more context
            this.logger.error(
              `Error in handler ${handler.method} for event ${eventType}:`,
              {
                error: handlerError,
                eventData: event.data,
                streamId: event.streamId,
              }
            );
          }
        }
      } catch (error) {
        const err = error as Error;
        this.logger.error(`Error processing event: ${err.message}`, err.stack);
      }
    });

    subscription.on('error', (error: Error) => {
      this.logger.error(`Subscription error: ${error.message}`, error.stack);
    });

    subscription.on('close', () => {
      this.logger.warn('Subscription closed');
    });
  }
}


