import { Body, Controller, Get, Headers, Post, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { AdminCommunicationsService } from './admin-communications.service';
import { CommunicationQueryDto } from './dto/communication-query.dto';
import { CreateCommunicationDto } from './dto/create-communication.dto';

@ApiTags('admin-communications')
@Controller('admin/communications')
export class AdminCommunicationsController {
  constructor(
    private readonly adminCommunicationsService: AdminCommunicationsService,
  ) {}

  @Get()
  list(@Query() query: CommunicationQueryDto) {
    return this.adminCommunicationsService.list(query);
  }

  @Post()
  send(
    @Body() dto: CreateCommunicationDto,
    @Headers('x-admin-actor-id') actorId?: string,
  ) {
    return this.adminCommunicationsService.send(dto, actorId);
  }
}
