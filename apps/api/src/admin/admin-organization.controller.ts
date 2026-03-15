import {
  Body,
  Controller,
  Get,
  Headers,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { AdminCatalogService } from './admin-catalog.service';
import { UpsertAreaDto } from './dto/upsert-area.dto';
import { UpsertRoleDto } from './dto/upsert-role.dto';
import { UpsertUserDto } from './dto/upsert-user.dto';

@ApiTags('admin-organization')
@Controller('admin')
export class AdminOrganizationController {
  constructor(private readonly adminCatalogService: AdminCatalogService) {}

  @Get('users')
  listUsers() {
    return this.adminCatalogService.listUsers();
  }

  @Post('users')
  createUser(
    @Body() dto: UpsertUserDto,
    @Headers('x-admin-actor-id') actorId?: string,
  ) {
    return this.adminCatalogService.createUser(dto, actorId);
  }

  @Patch('users/:id')
  updateUser(
    @Param('id') id: string,
    @Body() dto: UpsertUserDto,
    @Headers('x-admin-actor-id') actorId?: string,
  ) {
    return this.adminCatalogService.updateUser(id, dto, actorId);
  }

  @Get('roles')
  listRoles() {
    return this.adminCatalogService.listRoles();
  }

  @Post('roles')
  createRole(
    @Body() dto: UpsertRoleDto,
    @Headers('x-admin-actor-id') actorId?: string,
  ) {
    return this.adminCatalogService.createRole(dto, actorId);
  }

  @Patch('roles/:id')
  updateRole(
    @Param('id') id: string,
    @Body() dto: UpsertRoleDto,
    @Headers('x-admin-actor-id') actorId?: string,
  ) {
    return this.adminCatalogService.updateRole(id, dto, actorId);
  }

  @Get('areas')
  listAreas() {
    return this.adminCatalogService.listAreas();
  }

  @Post('areas')
  createArea(
    @Body() dto: UpsertAreaDto,
    @Headers('x-admin-actor-id') actorId?: string,
  ) {
    return this.adminCatalogService.createArea(dto, actorId);
  }

  @Patch('areas/:id')
  updateArea(
    @Param('id') id: string,
    @Body() dto: UpsertAreaDto,
    @Headers('x-admin-actor-id') actorId?: string,
  ) {
    return this.adminCatalogService.updateArea(id, dto, actorId);
  }
}
