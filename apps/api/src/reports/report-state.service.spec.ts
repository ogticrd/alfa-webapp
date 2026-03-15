import { ReportStateService } from './report-state.service';

describe('ReportStateService', () => {
  let service: ReportStateService;

  beforeEach(() => {
    service = new ReportStateService();
  });

  it('keeps received while approval is pending', () => {
    expect(
      service.derivePublicState({
        approvalState: 'pending',
        operationalState: 'resolved',
      }),
    ).toBe('received');
  });

  it('hides reports when approval is rejected', () => {
    expect(
      service.derivePublicState({
        approvalState: 'rejected',
        operationalState: 'in_progress',
      }),
    ).toBe('hidden');
  });

  it('maps approved reports to the operational public state', () => {
    expect(
      service.derivePublicState({
        approvalState: 'approved',
        operationalState: 'in_progress',
      }),
    ).toBe('in_progress');

    expect(
      service.derivePublicState({
        approvalState: 'approved',
        operationalState: 'resolved',
      }),
    ).toBe('resolved');

    expect(
      service.derivePublicState({
        approvalState: 'approved',
        operationalState: 'unresolved',
      }),
    ).toBe('unresolved');
  });

  it('sanitizes public text before exposure', () => {
    expect(
      service.sanitizePublicText('<script>alert(1)</script>Hola <b>mundo</b>'),
    ).toBe('Hola mundo');
  });
});
