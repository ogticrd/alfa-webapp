import { Body, Controller, Get, Param, Patch, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { AdminReportsQueryDto } from './dto/admin-reports-query.dto';
import { UpdateApprovalDto } from './dto/update-approval.dto';
import { UpdateOperationalStateDto } from './dto/update-operational-state.dto';
import { ReportsService } from './reports.service';

@ApiTags('admin-reports')
@Controller('admin/reports')
export class AdminReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get()
  list(@Query() query: AdminReportsQueryDto) {
    return this.reportsService.listAdmin(query);
  }

  @Get(':id')
  detail(@Param('id') id: string) {
    return this.reportsService.getAdmin(id);
  }

  @Patch(':id/approval')
  updateApproval(@Param('id') id: string, @Body() dto: UpdateApprovalDto) {
    return this.reportsService.updateApprovalState(id, dto);
  }

  @Patch(':id/operational-state')
  updateOperationalState(@Param('id') id: string, @Body() dto: UpdateOperationalStateDto) {
    return this.reportsService.updateOperationalState(id, dto);
  }
}
