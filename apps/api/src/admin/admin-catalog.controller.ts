import {
  Body,
  Controller,
  Get,
  Headers,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { AdminCatalogService } from './admin-catalog.service';
import { UpsertDirectoryCategoryDto } from './dto/upsert-directory-category.dto';
import { UpsertDirectoryEntryDto } from './dto/upsert-directory-entry.dto';
import { UpsertSettingDto } from './dto/upsert-setting.dto';
import { UpsertSiteContentDto } from './dto/upsert-site-content.dto';
import { UpsertTemplateDto } from './dto/upsert-template.dto';

@ApiTags('admin-catalog')
@Controller('admin')
export class AdminCatalogController {
  constructor(private readonly adminCatalogService: AdminCatalogService) {}

  @Get('templates')
  listTemplates() {
    return this.adminCatalogService.listTemplates();
  }

  @Post('templates')
  createTemplate(
    @Body() dto: UpsertTemplateDto,
    @Headers('x-admin-actor-id') actorId?: string,
  ) {
    return this.adminCatalogService.createTemplate(dto, actorId);
  }

  @Patch('templates/:id')
  updateTemplate(
    @Param('id') id: string,
    @Body() dto: UpsertTemplateDto,
    @Headers('x-admin-actor-id') actorId?: string,
  ) {
    return this.adminCatalogService.updateTemplate(id, dto, actorId);
  }

  @Get('directories/categories')
  listDirectoryCategories() {
    return this.adminCatalogService.listDirectoryCategories();
  }

  @Post('directories/categories')
  createDirectoryCategory(
    @Body() dto: UpsertDirectoryCategoryDto,
    @Headers('x-admin-actor-id') actorId?: string,
  ) {
    return this.adminCatalogService.createDirectoryCategory(dto, actorId);
  }

  @Patch('directories/categories/:id')
  updateDirectoryCategory(
    @Param('id') id: string,
    @Body() dto: UpsertDirectoryCategoryDto,
    @Headers('x-admin-actor-id') actorId?: string,
  ) {
    return this.adminCatalogService.updateDirectoryCategory(id, dto, actorId);
  }

  @Get('directories/entries')
  listDirectoryEntries(
    @Query('category_id') categoryId?: string,
    @Query('search') search?: string,
  ) {
    return this.adminCatalogService.listDirectoryEntries(categoryId, search);
  }

  @Post('directories/entries')
  createDirectoryEntry(
    @Body() dto: UpsertDirectoryEntryDto,
    @Headers('x-admin-actor-id') actorId?: string,
  ) {
    return this.adminCatalogService.createDirectoryEntry(dto, actorId);
  }

  @Patch('directories/entries/:id')
  updateDirectoryEntry(
    @Param('id') id: string,
    @Body() dto: UpsertDirectoryEntryDto,
    @Headers('x-admin-actor-id') actorId?: string,
  ) {
    return this.adminCatalogService.updateDirectoryEntry(id, dto, actorId);
  }

  @Get('content')
  listContent() {
    return this.adminCatalogService.listSiteContent();
  }

  @Get('content/:key')
  getContent(@Param('key') key: string) {
    return this.adminCatalogService.getSiteContent(key);
  }

  @Patch('content/:key')
  updateContent(
    @Param('key') key: string,
    @Body() dto: UpsertSiteContentDto,
    @Headers('x-admin-actor-id') actorId?: string,
  ) {
    return this.adminCatalogService.updateSiteContent(key, dto, actorId);
  }

  @Get('settings')
  listSettings() {
    return this.adminCatalogService.listSettings();
  }

  @Patch('settings/:key')
  updateSetting(
    @Param('key') key: string,
    @Body() dto: UpsertSettingDto,
    @Headers('x-admin-actor-id') actorId?: string,
  ) {
    return this.adminCatalogService.updateSetting(key, dto, actorId);
  }
}
