import { Body, Controller, Headers, Param, Patch } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { AdminCasesService } from './admin-cases.service';
import { UpdateEvidenceReviewDto } from './dto/update-evidence-review.dto';

@ApiTags('admin-evidence')
@Controller('admin/evidence')
export class AdminEvidenceController {
  constructor(private readonly adminCasesService: AdminCasesService) {}

  @Patch(':id/review')
  updateReview(
    @Param('id') id: string,
    @Body() dto: UpdateEvidenceReviewDto,
    @Headers('x-admin-actor-id') actorId?: string,
  ) {
    return this.adminCasesService.updateEvidenceReview(id, dto, actorId);
  }
}
