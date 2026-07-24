import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { AdminInboxController } from './admin-inbox.controller';
import { PublicMiscController } from './public-misc.controller';

@Module({
  imports: [AuthModule],
  controllers: [PublicMiscController, AdminInboxController],
})
export class MiscModule {}
