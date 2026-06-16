import { Injectable, Logger } from '@nestjs/common';
import { ResolvedEvent } from '@kurrent/kurrentdb-client';
import { UserCreatedEvent } from '@cqrs/cqrs-lib';
import { HandlesEvent } from '../../shared/decorators/handles-event.decorator';
import { UserService } from './user.service';

@Injectable()
export class UserDomainProjector {
  private readonly logger = new Logger(UserDomainProjector.name);

  constructor(private readonly userService: UserService) {}

  @HandlesEvent({ eventType: 'UserCreated', streamPrefix: 'user-' })
  async handleUserCreated(event: ResolvedEvent) {
    const eventData = event.event?.data;
    if (!eventData) {
      this.logger.warn('Received UserCreated event with no data');
      return;
    }

    // Extract user ID from stream name (format: user-{userId})
    const streamId = event.event?.streamId || '';
    const userId = streamId.replace('user-', '');

    const data =
      typeof eventData === 'string'
        ? (JSON.parse(eventData) as {
            firstName: string;
            lastName: string;
            email: string;
          })
        : (eventData as { firstName: string; lastName: string; email: string });

    const userCreatedEvent = new UserCreatedEvent(
      userId,
      data.firstName,
      data.lastName,
      data.email,
    );

    this.logger.log(`Processing UserCreated event for user: ${userId}`);

    await this.userService.create({
      name: `${userCreatedEvent.firstName} ${userCreatedEvent.lastName}`,
      email: userCreatedEvent.email,
    });

    this.logger.log(`User projection updated for user: ${userId}`);
  }

  @HandlesEvent({ eventType: 'UserUpdated', streamPrefix: 'user-' })
  async handleUserUpdated(event: ResolvedEvent) {
    // Stub: implement when command side emits canonical payload for updates
    const streamId = event.event?.streamId || '';
    this.logger.log(`Received UserUpdated for stream: ${streamId}`);
  }

  @HandlesEvent({ eventType: 'UserDeactivated', streamPrefix: 'user-' })
  async handleUserDeactivated(event: ResolvedEvent) {
    // Stub: implement when projection schema supports deactivation state
    const streamId = event.event?.streamId || '';
    this.logger.log(`Received UserDeactivated for stream: ${streamId}`);
  }
}


