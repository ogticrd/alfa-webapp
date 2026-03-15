import { Controller, Get, Headers } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { AdminCatalogService } from './admin-catalog.service';

@ApiTags('admin-bootstrap')
@Controller('admin/bootstrap')
export class AdminBootstrapController {
  constructor(private readonly adminCatalogService: AdminCatalogService) {}

  @Get()
  bootstrap(@Headers('x-admin-actor-id') actorId?: string) {
    return this.adminCatalogService.bootstrap(actorId);
  }
}
