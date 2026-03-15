import { Controller, Get, Param } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { AdminCatalogService } from './admin-catalog.service';

@ApiTags('public-site')
@Controller()
export class PublicSiteController {
  constructor(private readonly adminCatalogService: AdminCatalogService) {}

  @Get('site-content/:key')
  getSiteContent(@Param('key') key: string) {
    return this.adminCatalogService.getSiteContent(key);
  }

  @Get('directories')
  listDirectoryCategories() {
    return this.adminCatalogService.listPublicDirectoryCategories();
  }

  @Get('directories/:slug')
  getDirectoryCategory(@Param('slug') slug: string) {
    return this.adminCatalogService.getPublicDirectoryCategory(slug);
  }
}
