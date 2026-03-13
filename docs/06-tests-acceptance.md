# Tests and acceptance

## Acceptance criteria by feature
- **Create report**: stores data, returns ID, tech_state=received.
- **Evidence**: accepts allowed formats, rejects others.
- **Public list**: no PII or evidence exposure.
- **Approval**: changes approval_state and impacts public_state.
- **Operational change**: updates operational_state and triggers notification if applicable.

## Recommended tests
- Unit: state transition services
- Integration: public/admin endpoints
- E2E: full wizard flow

## Potential next steps (UI tests)
- Add responsive coverage (mobile/tablet viewports) for landing, wizard, directorios.
- Expand visual snapshots to include FAQ and privacy pages.
- Add accessibility checks for form controls and navigation (labels, focus order).

## Edge cases
- Contact without consent: 400
- Upload > limit: 413
- Rejected approval: hidden in public list
