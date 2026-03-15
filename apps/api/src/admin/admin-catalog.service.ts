import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { AuditLogService } from '../audit/audit-log.service';
import { PrismaService } from '../prisma/prisma.service';
import { AdminActorService } from './admin-actor.service';
import { UpsertAreaDto } from './dto/upsert-area.dto';
import { UpsertDirectoryCategoryDto } from './dto/upsert-directory-category.dto';
import { UpsertDirectoryEntryDto } from './dto/upsert-directory-entry.dto';
import { UpsertRoleDto } from './dto/upsert-role.dto';
import { UpsertSettingDto } from './dto/upsert-setting.dto';
import { UpsertSiteContentDto } from './dto/upsert-site-content.dto';
import { UpsertTemplateDto } from './dto/upsert-template.dto';
import { UpsertUserDto } from './dto/upsert-user.dto';

@Injectable()
export class AdminCatalogService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditLogService: AuditLogService,
    private readonly actorService: AdminActorService,
  ) {}

  async bootstrap(actorId?: string | null) {
    const [
      currentActor,
      users,
      roles,
      areas,
      templates,
      settings,
      contents,
      categories,
    ] = await Promise.all([
      this.actorService.resolve(actorId),
      this.listUsers(),
      this.listRoles(),
      this.listAreas(),
      this.listTemplates(),
      this.listSettings(),
      this.listSiteContent(),
      this.listDirectoryCategories(),
    ]);

    return {
      current_actor_id: currentActor?.id ?? null,
      users,
      roles,
      areas,
      templates,
      settings,
      contents,
      directory_categories: categories,
      navigation: [
        'dashboard',
        'cases',
        'communications',
        'users',
        'roles',
        'areas',
        'directories',
        'content',
        'analytics',
        'settings',
      ],
    };
  }

  async listUsers() {
    const users = await this.prisma.adminUser.findMany({
      include: {
        roles: {
          include: {
            role: true,
          },
        },
      },
      orderBy: { createdAt: 'asc' },
    });

    return users.map((user) => ({
      id: user.id,
      name: user.name,
      email: user.email,
      title: user.title,
      is_active: user.isActive,
      created_at: user.createdAt.toISOString(),
      roles: user.roles.map((membership) => ({
        id: membership.role.id,
        name: membership.role.name,
      })),
    }));
  }

  async createUser(dto: UpsertUserDto, actorId?: string | null) {
    const actor = await this.actorService.require(actorId);
    const user = await this.prisma.adminUser.create({
      data: {
        name: dto.name,
        email: dto.email,
        title: dto.title ?? null,
        isActive: dto.is_active ?? true,
      },
    });

    await this.syncUserRoles(user.id, dto.role_ids ?? []);

    await this.auditLogService.record({
      actor: actor.name,
      resourceType: 'admin_user',
      resourceId: user.id,
      action: 'admin.user.created',
      payload: {
        email: user.email,
        roleIds: dto.role_ids ?? [],
      },
    });

    return this.getUser(user.id);
  }

  async updateUser(
    userId: string,
    dto: UpsertUserDto,
    actorId?: string | null,
  ) {
    const actor = await this.actorService.require(actorId);
    await this.getUserOrThrow(userId);

    await this.prisma.adminUser.update({
      where: { id: userId },
      data: {
        name: dto.name,
        email: dto.email,
        title: dto.title ?? null,
        isActive: dto.is_active ?? true,
      },
    });

    if (dto.role_ids) {
      await this.syncUserRoles(userId, dto.role_ids);
    }

    await this.auditLogService.record({
      actor: actor.name,
      resourceType: 'admin_user',
      resourceId: userId,
      action: 'admin.user.updated',
      payload: {
        roleIds: dto.role_ids ?? null,
      },
    });

    return this.getUser(userId);
  }

  async listRoles() {
    const roles = await this.prisma.adminRole.findMany({
      include: {
        members: true,
      },
      orderBy: { name: 'asc' },
    });

    return roles.map((role) => ({
      id: role.id,
      name: role.name,
      description: role.description,
      member_count: role.members.length,
    }));
  }

  async createRole(dto: UpsertRoleDto, actorId?: string | null) {
    const actor = await this.actorService.require(actorId);
    const role = await this.prisma.adminRole.create({
      data: {
        name: dto.name,
        description: dto.description ?? null,
      },
    });

    await this.auditLogService.record({
      actor: actor.name,
      resourceType: 'admin_role',
      resourceId: role.id,
      action: 'admin.role.created',
      payload: {
        name: role.name,
      },
    });

    return role;
  }

  async updateRole(
    roleId: string,
    dto: UpsertRoleDto,
    actorId?: string | null,
  ) {
    const actor = await this.actorService.require(actorId);
    const role = await this.prisma.adminRole.update({
      where: { id: roleId },
      data: {
        name: dto.name,
        description: dto.description ?? null,
      },
    });

    await this.auditLogService.record({
      actor: actor.name,
      resourceType: 'admin_role',
      resourceId: role.id,
      action: 'admin.role.updated',
      payload: {
        name: role.name,
      },
    });

    return role;
  }

  async listAreas() {
    const areas = await this.prisma.adminArea.findMany({
      include: {
        _count: {
          select: {
            currentReports: true,
          },
        },
      },
      orderBy: { name: 'asc' },
    });

    return areas.map((area) => ({
      id: area.id,
      name: area.name,
      slug: area.slug,
      description: area.description,
      color: area.color,
      is_active: area.isActive,
      active_case_count: area._count.currentReports,
    }));
  }

  async createArea(dto: UpsertAreaDto, actorId?: string | null) {
    const actor = await this.actorService.require(actorId);
    const area = await this.prisma.adminArea.create({
      data: {
        name: dto.name,
        slug: dto.slug,
        description: dto.description ?? null,
        color: dto.color ?? null,
        isActive: dto.is_active ?? true,
      },
    });

    await this.auditLogService.record({
      actor: actor.name,
      resourceType: 'admin_area',
      resourceId: area.id,
      action: 'admin.area.created',
      payload: {
        slug: area.slug,
      },
    });

    return area;
  }

  async updateArea(
    areaId: string,
    dto: UpsertAreaDto,
    actorId?: string | null,
  ) {
    const actor = await this.actorService.require(actorId);
    const area = await this.prisma.adminArea.update({
      where: { id: areaId },
      data: {
        name: dto.name,
        slug: dto.slug,
        description: dto.description ?? null,
        color: dto.color ?? null,
        isActive: dto.is_active ?? true,
      },
    });

    await this.auditLogService.record({
      actor: actor.name,
      resourceType: 'admin_area',
      resourceId: area.id,
      action: 'admin.area.updated',
      payload: {
        slug: area.slug,
      },
    });

    return area;
  }

  async listTemplates() {
    const templates = await this.prisma.communicationTemplate.findMany({
      include: {
        createdBy: true,
      },
      orderBy: { name: 'asc' },
    });

    return templates.map((template) => ({
      id: template.id,
      name: template.name,
      channel: template.channel,
      subject: template.subject,
      body: template.body,
      is_active: template.isActive,
      created_by: template.createdBy
        ? {
            id: template.createdBy.id,
            name: template.createdBy.name,
          }
        : null,
    }));
  }

  async createTemplate(dto: UpsertTemplateDto, actorId?: string | null) {
    const actor = await this.actorService.require(actorId);
    const template = await this.prisma.communicationTemplate.create({
      data: {
        name: dto.name,
        channel: dto.channel,
        subject: dto.subject ?? null,
        body: dto.body,
        isActive: dto.is_active ?? true,
        createdById: actor.id,
      },
    });

    await this.auditLogService.record({
      actor: actor.name,
      resourceType: 'communication_template',
      resourceId: template.id,
      action: 'admin.template.created',
      payload: {
        channel: template.channel,
      },
    });

    return template;
  }

  async updateTemplate(
    templateId: string,
    dto: UpsertTemplateDto,
    actorId?: string | null,
  ) {
    const actor = await this.actorService.require(actorId);
    const template = await this.prisma.communicationTemplate.update({
      where: { id: templateId },
      data: {
        name: dto.name,
        channel: dto.channel,
        subject: dto.subject ?? null,
        body: dto.body,
        isActive: dto.is_active ?? true,
      },
    });

    await this.auditLogService.record({
      actor: actor.name,
      resourceType: 'communication_template',
      resourceId: template.id,
      action: 'admin.template.updated',
      payload: {
        channel: template.channel,
      },
    });

    return template;
  }

  async listDirectoryCategories() {
    const categories = await this.prisma.directoryCategory.findMany({
      include: {
        _count: {
          select: {
            entries: true,
          },
        },
      },
      orderBy: { name: 'asc' },
    });

    return categories.map((category) => ({
      id: category.id,
      slug: category.slug,
      name: category.name,
      description: category.description,
      image: category.image,
      payload: category.payload,
      entry_count: category._count.entries,
    }));
  }

  async createDirectoryCategory(
    dto: UpsertDirectoryCategoryDto,
    actorId?: string | null,
  ) {
    const actor = await this.actorService.require(actorId);
    const category = await this.prisma.directoryCategory.create({
      data: {
        slug: dto.slug,
        name: dto.name,
        description: dto.description,
        image: dto.image ?? null,
        payload: (dto.payload ?? {}) as Prisma.InputJsonValue,
      },
    });

    await this.auditLogService.record({
      actor: actor.name,
      resourceType: 'directory_category',
      resourceId: category.id,
      action: 'directory.category.created',
      payload: {
        slug: category.slug,
      },
    });

    return category;
  }

  async updateDirectoryCategory(
    categoryId: string,
    dto: UpsertDirectoryCategoryDto,
    actorId?: string | null,
  ) {
    const actor = await this.actorService.require(actorId);
    const category = await this.prisma.directoryCategory.update({
      where: { id: categoryId },
      data: {
        slug: dto.slug,
        name: dto.name,
        description: dto.description,
        image: dto.image ?? null,
        payload: (dto.payload ?? {}) as Prisma.InputJsonValue,
      },
    });

    await this.auditLogService.record({
      actor: actor.name,
      resourceType: 'directory_category',
      resourceId: category.id,
      action: 'directory.category.updated',
      payload: {
        slug: category.slug,
      },
    });

    return category;
  }

  async listDirectoryEntries(categoryId?: string, search?: string) {
    const entries = await this.prisma.directoryEntry.findMany({
      where: {
        categoryId: categoryId ?? undefined,
        OR: search
          ? [
              { name: { contains: search, mode: 'insensitive' } },
              { description: { contains: search, mode: 'insensitive' } },
              { address: { contains: search, mode: 'insensitive' } },
            ]
          : undefined,
      },
      include: {
        category: true,
      },
      orderBy: [{ isFeatured: 'desc' }, { name: 'asc' }],
    });

    return entries.map((entry) => ({
      id: entry.id,
      category_id: entry.categoryId,
      category_name: entry.category.name,
      name: entry.name,
      description: entry.description,
      status_label: entry.statusLabel,
      region: entry.region,
      address: entry.address,
      phone: entry.phone,
      hours: entry.hours,
      services: entry.services,
      animals: entry.animals,
      image: entry.image,
      website: entry.website,
      is_featured: entry.isFeatured,
      is_active: entry.isActive,
    }));
  }

  async createDirectoryEntry(
    dto: UpsertDirectoryEntryDto,
    actorId?: string | null,
  ) {
    const actor = await this.actorService.require(actorId);
    const entry = await this.prisma.directoryEntry.create({
      data: {
        categoryId: dto.category_id,
        name: dto.name,
        description: dto.description,
        statusLabel: dto.status_label ?? null,
        region: dto.region ?? null,
        address: dto.address,
        phone: dto.phone ?? null,
        hours: dto.hours ?? null,
        services: (dto.services ?? []) as Prisma.InputJsonValue,
        animals: (dto.animals ?? []) as Prisma.InputJsonValue,
        image: dto.image ?? null,
        website: dto.website ?? null,
        isFeatured: dto.is_featured ?? false,
        isActive: dto.is_active ?? true,
      },
    });

    await this.auditLogService.record({
      actor: actor.name,
      resourceType: 'directory_entry',
      resourceId: entry.id,
      action: 'directory.entry.created',
      payload: {
        categoryId: entry.categoryId,
      },
    });

    return entry;
  }

  async updateDirectoryEntry(
    entryId: string,
    dto: UpsertDirectoryEntryDto,
    actorId?: string | null,
  ) {
    const actor = await this.actorService.require(actorId);
    const entry = await this.prisma.directoryEntry.update({
      where: { id: entryId },
      data: {
        categoryId: dto.category_id,
        name: dto.name,
        description: dto.description,
        statusLabel: dto.status_label ?? null,
        region: dto.region ?? null,
        address: dto.address,
        phone: dto.phone ?? null,
        hours: dto.hours ?? null,
        services: (dto.services ?? []) as Prisma.InputJsonValue,
        animals: (dto.animals ?? []) as Prisma.InputJsonValue,
        image: dto.image ?? null,
        website: dto.website ?? null,
        isFeatured: dto.is_featured ?? false,
        isActive: dto.is_active ?? true,
      },
    });

    await this.auditLogService.record({
      actor: actor.name,
      resourceType: 'directory_entry',
      resourceId: entry.id,
      action: 'directory.entry.updated',
      payload: {
        categoryId: entry.categoryId,
      },
    });

    return entry;
  }

  async listSiteContent() {
    const contents = await this.prisma.siteContent.findMany({
      orderBy: { key: 'asc' },
    });

    return contents.map((item) => ({
      key: item.key,
      title: item.title,
      description: item.description,
      payload: item.payload,
      updated_at: item.updatedAt.toISOString(),
    }));
  }

  async getSiteContent(key: string) {
    const content = await this.prisma.siteContent.findUnique({
      where: { key },
    });

    if (!content) {
      throw new NotFoundException('Site content not found');
    }

    return {
      key: content.key,
      title: content.title,
      description: content.description,
      payload: content.payload,
      updated_at: content.updatedAt.toISOString(),
    };
  }

  async updateSiteContent(
    key: string,
    dto: UpsertSiteContentDto,
    actorId?: string | null,
  ) {
    const actor = await this.actorService.require(actorId);

    const content = await this.prisma.siteContent.upsert({
      where: { key },
      update: {
        title: dto.title,
        description: dto.description ?? null,
        payload: dto.payload as Prisma.InputJsonValue,
        updatedById: actor.id,
      },
      create: {
        key,
        title: dto.title,
        description: dto.description ?? null,
        payload: dto.payload as Prisma.InputJsonValue,
        updatedById: actor.id,
      },
    });

    await this.auditLogService.record({
      actor: actor.name,
      resourceType: 'site_content',
      resourceId: content.key,
      action: 'site.content.updated',
      payload: {
        title: content.title,
      },
    });

    return this.getSiteContent(content.key);
  }

  async listSettings() {
    const settings = await this.prisma.adminSetting.findMany({
      orderBy: { key: 'asc' },
    });

    return settings.map((setting) => ({
      key: setting.key,
      label: setting.label,
      value: setting.value,
      updated_at: setting.updatedAt.toISOString(),
    }));
  }

  async updateSetting(
    key: string,
    dto: UpsertSettingDto,
    actorId?: string | null,
  ) {
    const actor = await this.actorService.require(actorId);
    const setting = await this.prisma.adminSetting.upsert({
      where: { key },
      update: {
        label: dto.label,
        value: dto.value as Prisma.InputJsonValue,
        updatedById: actor.id,
      },
      create: {
        key,
        label: dto.label,
        value: dto.value as Prisma.InputJsonValue,
        updatedById: actor.id,
      },
    });

    await this.auditLogService.record({
      actor: actor.name,
      resourceType: 'admin_setting',
      resourceId: setting.key,
      action: 'admin.setting.updated',
      payload: {
        label: setting.label,
      },
    });

    return {
      key: setting.key,
      label: setting.label,
      value: setting.value,
      updated_at: setting.updatedAt.toISOString(),
    };
  }

  async listPublicDirectoryCategories() {
    const categories = await this.prisma.directoryCategory.findMany({
      where: {
        entries: {
          some: {
            isActive: true,
          },
        },
      },
      include: {
        entries: {
          where: {
            isActive: true,
          },
        },
      },
      orderBy: { name: 'asc' },
    });

    return categories.map((category) => ({
      slug: category.slug,
      name: category.name,
      description: category.description,
      image: category.image,
      payload: category.payload,
      entry_count: category.entries.length,
    }));
  }

  async getPublicDirectoryCategory(slug: string) {
    const category = await this.prisma.directoryCategory.findUnique({
      where: { slug },
      include: {
        entries: {
          where: {
            isActive: true,
          },
          orderBy: [{ isFeatured: 'desc' }, { name: 'asc' }],
        },
      },
    });

    if (!category) {
      throw new NotFoundException('Directory category not found');
    }

    return {
      slug: category.slug,
      name: category.name,
      description: category.description,
      image: category.image,
      payload: category.payload,
      entries: category.entries.map((entry) => ({
        id: entry.id,
        name: entry.name,
        description: entry.description,
        status_label: entry.statusLabel,
        region: entry.region,
        address: entry.address,
        phone: entry.phone,
        hours: entry.hours,
        services: entry.services,
        animals: entry.animals,
        image: entry.image,
        website: entry.website,
        is_featured: entry.isFeatured,
      })),
    };
  }

  private async getUser(userId: string) {
    const users = await this.listUsers();
    return users.find((item) => item.id === userId) ?? null;
  }

  private async getUserOrThrow(userId: string) {
    const user = await this.prisma.adminUser.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('Admin user not found');
    }

    return user;
  }

  private async syncUserRoles(userId: string, roleIds: string[]) {
    const existingRoles = await this.prisma.adminRole.findMany({
      where: {
        id: {
          in: roleIds,
        },
      },
      select: { id: true },
    });

    await this.prisma.$transaction([
      this.prisma.adminUserRole.deleteMany({
        where: { userId },
      }),
      this.prisma.adminUserRole.createMany({
        data: existingRoles.map((role) => ({
          userId,
          roleId: role.id,
        })),
      }),
    ]);
  }
}
