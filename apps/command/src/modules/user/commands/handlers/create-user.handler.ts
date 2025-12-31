import { CommandHandler, ICommandHandler, EventBus } from '@nestjs/cqrs';
import { CreateUserCommand } from '../create-user.command';
import { UserCreatedEvent } from '@cqrs/cqrs-lib';
import { EventStoreService } from '@cqrs/cqrs-lib';
import { v4 as uuidv4 } from 'uuid';

@CommandHandler(CreateUserCommand)
export class CreateUserHandler implements ICommandHandler<CreateUserCommand> {
  constructor(
    private readonly eventStoreService: EventStoreService,
    private readonly eventBus: EventBus,
  ) {}

  async execute(command: CreateUserCommand): Promise<string> {
    // Generate user ID
    const userId = uuidv4();

    // Create the event
    const userCreatedEvent = new UserCreatedEvent(
      userId,
      command.firstName,
      command.lastName,
      command.email,
    );

    // Create JSON event for EventStore
    await this.eventStoreService.mapAndAppend(
      { ...userCreatedEvent },
      UserCreatedEvent,
    );
    return userId;
  }
}

