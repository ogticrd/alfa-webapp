import {
  Body,
  Controller,
  Get,
  Headers,
  Param,
  Patch,
  Query,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { AdminReportsQueryDto } from './dto/admin-reports-query.dto';
import { UpdateApprovalDto } from './dto/update-approval.dto';
import { UpdateOperationalStateDto } from './dto/update-operational-state.dto';
import { AdminReportsService } from './admin-reports.service';

@ApiTags('admin-reports')
@Controller('admin/reports')
export class AdminReportsController {
  constructor(private readonly adminReportsService: AdminReportsService) {}

  @Get()
  list(@Query() query: AdminReportsQueryDto) {
    return this.adminReportsService.list(query);
  }

  @Get(':id')
  detail(@Param('id') id: string) {
    return this.adminReportsService.detail(id);
  }

  @Patch(':id/approval')
  updateApproval(
    @Param('id') id: string,
    @Body() dto: UpdateApprovalDto,
    @Headers('x-admin-actor-id') actorId?: string,
  ) {
    return this.adminReportsService.updateApprovalState(id, dto, actorId);
  }

  @Patch(':id/operational-state')
  updateOperationalState(
    @Param('id') id: string,
    @Body() dto: UpdateOperationalStateDto,
    @Headers('x-admin-actor-id') actorId?: string,
  ) {
    return this.adminReportsService.updateOperationalState(id, dto, actorId);
  }
}
