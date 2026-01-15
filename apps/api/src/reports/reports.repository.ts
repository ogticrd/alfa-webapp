import { CreateReportDto } from './dto/create-report.dto';

export const REPORTS_REPOSITORY = Symbol('REPORTS_REPOSITORY');

export interface ReportsRepository {
  create(dto: CreateReportDto): Promise<{ id: string; tech_state: string; public_state: string }>;
}
