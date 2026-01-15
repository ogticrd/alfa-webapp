# REST API v1

## Public API
### POST /api/v1/reports
**Request**
```json
{
  "type": "abuse",
  "description": "Details...",
  "location_text": "Street 123",
  "location_lat": -12.05,
  "location_lng": -77.03,
  "contact_email": "a@b.com",
  "contact_whatsapp": "+519999999",
  "contact_consent": true
}
```
**Response 201**
```json
{
  "id": "uuid",
  "tech_state": "received",
  "public_state": "received"
}
```
Validation: type required, description min 10, location_text required, lat/lng range, consent required if contact provided.

Errors: 400 validation, 429 rate limit, 500.

### POST /api/v1/reports/{id}/evidence
- Multipart upload
- Allowed types: jpg/png/mp4
- Max 5 files

### GET /api/v1/reports
- Filters: type, public_state, date_from, date_to, area
- Only reports with approval_state=approved

### GET /api/v1/reports/{id}
- Public detail without PII or evidence

## Backoffice API
### GET /api/v1/admin/reports
- Filters by approval_state, operational_state, type

### GET /api/v1/admin/reports/{id}
- Includes PII and evidence (internal signed URLs)

### PATCH /api/v1/admin/reports/{id}/approval
```json
{ "approval_state": "approved" }
```

### PATCH /api/v1/admin/reports/{id}/operational-state
```json
{ "operational_state": "in_progress" }
```

### GET /api/v1/admin/audit
- Filter by report_id

## Versioning
- Prefix `/api/v1`

## MVP security note
- Admin endpoints unauthenticated for MVP; assume controlled network.
