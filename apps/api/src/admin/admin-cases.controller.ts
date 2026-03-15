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
import { UpdateApprovalDto } from '../reports/dto/update-approval.dto';
import { UpdateOperationalStateDto } from '../reports/dto/update-operational-state.dto';
import { AdminCasesService } from './admin-cases.service';
import { CreateCaseAssignmentDto } from './dto/create-case-assignment.dto';
import { CreateCaseNoteDto } from './dto/create-case-note.dto';
import { CaseQueryDto } from './dto/case-query.dto';
import { UpdateCasePriorityDto } from './dto/update-case-priority.dto';
import { UpdateCaseSlaDto } from './dto/update-case-sla.dto';
import { UpdateCaseWorkflowDto } from './dto/update-case-workflow.dto';

@ApiTags('admin-cases')
@Controller('admin/cases')
export class AdminCasesController {
  constructor(private readonly adminCasesService: AdminCasesService) {}

  @Get()
  list(@Query() query: CaseQueryDto) {
    return this.adminCasesService.list(query);
  }

  @Get(':id')
  detail(@Param('id') id: string) {
    return this.adminCasesService.detail(id);
  }

  @Patch(':id/workflow')
  updateWorkflow(
    @Param('id') id: string,
    @Body() dto: UpdateCaseWorkflowDto,
    @Headers('x-admin-actor-id') actorId?: string,
  ) {
    return this.adminCasesService.updateWorkflow(id, dto, actorId);
  }

  @Patch(':id/priority')
  updatePriority(
    @Param('id') id: string,
    @Body() dto: UpdateCasePriorityDto,
    @Headers('x-admin-actor-id') actorId?: string,
  ) {
    return this.adminCasesService.updatePriority(id, dto, actorId);
  }

  @Patch(':id/sla')
  updateSla(
    @Param('id') id: string,
    @Body() dto: UpdateCaseSlaDto,
    @Headers('x-admin-actor-id') actorId?: string,
  ) {
    return this.adminCasesService.updateSla(id, dto, actorId);
  }

  @Patch(':id/approval')
  updateApproval(
    @Param('id') id: string,
    @Body() dto: UpdateApprovalDto,
    @Headers('x-admin-actor-id') actorId?: string,
  ) {
    return this.adminCasesService.updateApprovalState(id, dto, actorId);
  }

  @Patch(':id/operational-state')
  updateOperationalState(
    @Param('id') id: string,
    @Body() dto: UpdateOperationalStateDto,
    @Headers('x-admin-actor-id') actorId?: string,
  ) {
    return this.adminCasesService.updateOperationalState(id, dto, actorId);
  }

  @Post(':id/assignments')
  createAssignment(
    @Param('id') id: string,
    @Body() dto: CreateCaseAssignmentDto,
    @Headers('x-admin-actor-id') actorId?: string,
  ) {
    return this.adminCasesService.createAssignment(id, dto, actorId);
  }

  @Post(':id/notes')
  createNote(
    @Param('id') id: string,
    @Body() dto: CreateCaseNoteDto,
    @Headers('x-admin-actor-id') actorId?: string,
  ) {
    return this.adminCasesService.createNote(id, dto, actorId);
  }
}
