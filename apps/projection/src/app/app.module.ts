import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DrizzleModule } from '../drizzle/drizzle.module';
import { UserModule } from './user/user.module';
import { EventStoreModule } from '@cqrs/cqrs-lib';

@Module({
  imports: [DrizzleModule, UserModule, EventStoreModule.forRoot()],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
