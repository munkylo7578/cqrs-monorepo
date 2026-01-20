import { Module } from '@nestjs/common';
import { UserService } from './user.service';
import { UserProjectionService } from './projections/user-projection.service';

@Module({
  providers: [UserService, UserProjectionService],
})
export class UserModule {}
