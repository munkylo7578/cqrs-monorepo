import { Inject, Injectable } from '@nestjs/common';
import { DRIZZLE_PROVIDER } from '../../drizzle/drizzle.provider';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import * as schema from '@cqrs/cqrs-lib';
import { CreateUserDto } from './dto/create-user.dto';
import { users } from '@cqrs/cqrs-lib';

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
