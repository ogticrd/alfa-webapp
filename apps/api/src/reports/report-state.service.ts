import { Injectable } from '@nestjs/common';
import { ApprovalState, OperationalState, PublicState } from '@prisma/client';

@Injectable()
export class ReportStateService {
  derivePublicState(input: {
    approvalState: ApprovalState;
    operationalState: OperationalState;
  }): PublicState {
    if (input.approvalState === 'rejected') {
      return 'hidden';
    }

    if (input.approvalState === 'pending') {
      return 'received';
    }

    return input.operationalState;
  }

  sanitizePublicText(value: string): string {
    return value
      .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }
}
