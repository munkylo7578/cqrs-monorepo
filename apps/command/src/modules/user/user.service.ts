import { Injectable } from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import { CreateUserCommand } from './commands/create-user.command';
import { CreateUserDto } from './dto/create-user.dto';

@Injectable()
export class UserService {
  constructor(private readonly commandBus: CommandBus) {}

  async createUser(createUserDto: CreateUserDto): Promise<string> {
    const command = new CreateUserCommand(
      createUserDto.firstName,
      createUserDto.lastName,
      createUserDto.email,
    );

    const userId = await this.commandBus.execute(command);
    return userId;
  }
}

