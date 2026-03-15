import {
  ApprovalState,
  OperationalState,
  PublicState,
  WorkflowStage,
} from '@prisma/client';

export function derivePublicState(input: {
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

export function inferWorkflowStageFromApproval(
  current: WorkflowStage,
  approvalState: ApprovalState,
): WorkflowStage {
  if (approvalState === 'rejected') {
    return 'discarded';
  }

  if (approvalState === 'approved' && ['new', 'review'].includes(current)) {
    return 'validated';
  }

  return current;
}

export function inferWorkflowStageFromOperational(
  current: WorkflowStage,
  operationalState: OperationalState,
): WorkflowStage {
  if (operationalState === 'resolved') {
    return 'resolved';
  }

  if (operationalState === 'unresolved') {
    return 'discarded';
  }

  if (current === 'validated' || current === 'assigned') {
    return 'in_progress';
  }

  return current;
}

export function interpolateTemplate(
  template: string,
  variables: Record<string, string | null | undefined>,
) {
  return template.replace(
    /\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g,
    (_, key: string) => {
      return variables[key] ?? '';
    },
  );
}

export function isCaseOverdue(slaDueAt?: Date | null) {
  if (!slaDueAt) {
    return false;
  }

  return slaDueAt.getTime() < Date.now();
}

export function jsonArrayToStrings(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.filter((item): item is string => typeof item === 'string');
}
