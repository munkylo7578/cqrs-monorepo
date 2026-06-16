import { Inject, Injectable } from '@nestjs/common';
import { DRIZZLE_PROVIDER } from '@cqrs/db-lib';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import * as schema from '@cqrs/db-lib';
import { CreateUserDto } from './dto/create-user.dto';
import { users } from '@cqrs/db-lib';

@Injectable()
export class UserService {
  constructor(
    @Inject(DRIZZLE_PROVIDER)
    private readonly db: NodePgDatabase<typeof schema>,
  ) {}

  async create(createUserDto: CreateUserDto) {
    const [newUser] = await this.db
      .insert(users)
      .values(createUserDto)
      .returning();
    return newUser;
  }
}
