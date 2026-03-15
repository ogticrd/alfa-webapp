import { Injectable, OnModuleInit } from '@nestjs/common';
import { NotificationChannel, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import {
  DEFAULT_ADMIN_AREAS,
  DEFAULT_ADMIN_ROLES,
  DEFAULT_ADMIN_SETTINGS,
  DEFAULT_ADMIN_USERS,
  DEFAULT_COMMUNICATION_TEMPLATES,
  DEFAULT_DIRECTORY_CATEGORIES,
  DEFAULT_DIRECTORY_ENTRIES,
  DEFAULT_SITE_CONTENT,
} from './admin-defaults';

@Injectable()
export class AdminSeedService implements OnModuleInit {
  constructor(private readonly prisma: PrismaService) {}

  async onModuleInit() {
    await this.seed();
  }

  private async seed() {
    for (const role of DEFAULT_ADMIN_ROLES) {
      await this.prisma.adminRole.upsert({
        where: { name: role.name },
        update: {
          description: role.description,
        },
        create: role,
      });
    }

    for (const user of DEFAULT_ADMIN_USERS) {
      await this.prisma.adminUser.upsert({
        where: { email: user.email },
        update: {
          name: user.name,
          title: user.title,
          isActive: true,
        },
        create: {
          id: user.id,
          email: user.email,
          name: user.name,
          title: user.title,
        },
      });
    }

    for (const user of DEFAULT_ADMIN_USERS) {
      const persistedUser = await this.prisma.adminUser.findUnique({
        where: { email: user.email },
      });

      if (!persistedUser) {
        continue;
      }

      for (const roleName of user.roles) {
        const role = await this.prisma.adminRole.findUnique({
          where: { name: roleName },
        });

        if (!role) {
          continue;
        }

        await this.prisma.adminUserRole.upsert({
          where: {
            userId_roleId: {
              userId: persistedUser.id,
              roleId: role.id,
            },
          },
          update: {},
          create: {
            userId: persistedUser.id,
            roleId: role.id,
          },
        });
      }
    }

    for (const area of DEFAULT_ADMIN_AREAS) {
      await this.prisma.adminArea.upsert({
        where: { slug: area.slug },
        update: {
          name: area.name,
          description: area.description,
          color: area.color,
          isActive: true,
        },
        create: area,
      });
    }

    for (const template of DEFAULT_COMMUNICATION_TEMPLATES) {
      await this.prisma.communicationTemplate.upsert({
        where: { name: template.name },
        update: {
          channel: template.channel as NotificationChannel,
          subject: template.subject,
          body: template.body,
          isActive: true,
        },
        create: {
          id: template.id,
          name: template.name,
          channel: template.channel as NotificationChannel,
          subject: template.subject,
          body: template.body,
        },
      });
    }

    for (const setting of DEFAULT_ADMIN_SETTINGS) {
      await this.prisma.adminSetting.upsert({
        where: { key: setting.key },
        update: {
          label: setting.label,
          value: setting.value as Prisma.InputJsonValue,
        },
        create: {
          id: setting.id,
          key: setting.key,
          label: setting.label,
          value: setting.value as Prisma.InputJsonValue,
        },
      });
    }

    for (const content of DEFAULT_SITE_CONTENT) {
      await this.prisma.siteContent.upsert({
        where: { key: content.key },
        update: {
          title: content.title,
          description: content.description,
          payload: content.payload as Prisma.InputJsonValue,
        },
        create: {
          id: content.id,
          key: content.key,
          title: content.title,
          description: content.description,
          payload: content.payload as Prisma.InputJsonValue,
        },
      });
    }

    for (const category of DEFAULT_DIRECTORY_CATEGORIES) {
      await this.prisma.directoryCategory.upsert({
        where: { slug: category.slug },
        update: {
          name: category.name,
          description: category.description,
          image: category.image,
          payload: category.payload as Prisma.InputJsonValue,
        },
        create: {
          id: category.id,
          slug: category.slug,
          name: category.name,
          description: category.description,
          image: category.image,
          payload: category.payload as Prisma.InputJsonValue,
        },
      });
    }

    for (const entry of DEFAULT_DIRECTORY_ENTRIES) {
      await this.prisma.directoryEntry.upsert({
        where: {
          categoryId_name: {
            categoryId: entry.categoryId,
            name: entry.name,
          },
        },
        update: {
          description: entry.description,
          statusLabel: entry.statusLabel,
          region: entry.region,
          address: entry.address,
          phone: entry.phone,
          hours: entry.hours,
          services: entry.services as Prisma.InputJsonValue,
          animals: entry.animals as Prisma.InputJsonValue,
          image: entry.image,
          isFeatured: entry.isFeatured,
          isActive: true,
        },
        create: {
          id: entry.id,
          categoryId: entry.categoryId,
          name: entry.name,
          description: entry.description,
          statusLabel: entry.statusLabel,
          region: entry.region,
          address: entry.address,
          phone: entry.phone,
          hours: entry.hours,
          services: entry.services as Prisma.InputJsonValue,
          animals: entry.animals as Prisma.InputJsonValue,
          image: entry.image,
          isFeatured: entry.isFeatured,
        },
      });
    }
  }
}
