import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { AdminDirectoriesController } from './admin-directories.controller';
import { PublicDirectoriesController } from './public-directories.controller';

@Module({
  imports: [AuthModule],
  controllers: [PublicDirectoriesController, AdminDirectoriesController],
})
export class DirectoriesModule {}
