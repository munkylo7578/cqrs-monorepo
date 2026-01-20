import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { EventStoreService } from '@cqrs/cqrs-lib';
import { UserService } from '../user.service';
import { UserCreatedEvent } from '@cqrs/cqrs-lib';
import { ResolvedEvent, START } from '@kurrent/kurrentdb-client';

@Injectable()
export class UserProjectionService implements OnModuleInit {
  private readonly logger = new Logger(UserProjectionService.name);

  constructor(
    private readonly eventStoreService: EventStoreService,
    private readonly userService: UserService,
  ) {}

  async onModuleInit() {
    await this.subscribeToUserEvents();
  }

  private async subscribeToUserEvents() {
    this.logger.log('Subscribing to user events from EventStoreDB...');

    // Subscribe to all streams and filter for user-related events
    const subscription = this.eventStoreService.subscribeToAll({
      fromPosition: START,
    });

    subscription.on('data', async (resolvedEvent: ResolvedEvent) => {
      try {
        // Check if this is a user-related stream
        const streamId = resolvedEvent.event?.streamId;
        if (!streamId || !streamId.startsWith('user-')) {
          return;
        }

        // Check if this is a UserCreated event
        const eventType = resolvedEvent.event?.type;
        if (eventType === 'UserCreated') {
          await this.handleUserCreatedEvent(resolvedEvent);
        }
      } catch (error) {
        this.logger.error(
          `Error processing event: ${error.message}`,
          error.stack,
        );
      }
    });

    subscription.on('error', (error) => {
      this.logger.error(`Subscription error: ${error.message}`, error.stack);
    });

    subscription.on('close', () => {
      this.logger.warn('Subscription closed');
    });
  }

  private async handleUserCreatedEvent(resolvedEvent: ResolvedEvent) {
    const eventData = resolvedEvent.event?.data;
    if (!eventData) {
      this.logger.warn('Received UserCreated event with no data');
      return;
    }

    // Extract user ID from stream name (format: user-{userId})
    const streamId = resolvedEvent.event?.streamId || '';
    const userId = streamId.replace('user-', '');

    // Parse event data (it should be JSON)
    const data = typeof eventData === 'string'
      ? JSON.parse(eventData) as { firstName: string; lastName: string; email: string }
      : eventData as { firstName: string; lastName: string; email: string };

    // Create UserCreatedEvent instance from the stored data
    const userCreatedEvent = new UserCreatedEvent(
      userId,
      data.firstName,
      data.lastName,
      data.email,
    );

    this.logger.log(`Processing UserCreated event for user: ${userId}`);

    // Save to projection database
    await this.userService.create({
      name: `${userCreatedEvent.firstName} ${userCreatedEvent.lastName}`,
      email: userCreatedEvent.email,
    });

    this.logger.log(`User projection updated for user: ${userId}`);
  }
}

