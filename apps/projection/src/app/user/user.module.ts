import { Module } from '@nestjs/common';
import { UserService } from './user.service';
import { UserDomainProjector } from './user-domain-projector';
import { DrizzleModule } from '@cqrs/db-lib';

@Module({
  imports:[DrizzleModule],
  providers: [UserService, UserDomainProjector],
})
export class UserModule {}
