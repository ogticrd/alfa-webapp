# Data model

## Entities
### Report
- id (UUID)
- created_at, updated_at
- type (enum)
- description (string)
- location_text (string)
- location_lat, location_lng (decimal)
- contact_email (string, nullable, private)
- contact_whatsapp (string, nullable, private)
- contact_consent (bool)
- tech_state (enum)
- approval_state (enum)
- operational_state (enum)
- public_state (enum derived)
- internal_subreason (string, nullable)

### Evidence
- id (UUID)
- report_id (FK)
- type (enum: photo, video)
- storage_provider (enum: s3)
- storage_key (string, private)
- original_filename (string)
- mime_type (string)
- size_bytes (int)
- created_at

### Notification
- id (UUID)
- report_id (FK)
- channel (enum: email, whatsapp)
- destination (string, private)
- event (enum: confirmation, state_change)
- status (enum: pending, sent, failed)
- error_msg (string, nullable)
- created_at, updated_at

### Directory (basic catalog)
- id (UUID)
- type (enum)
- name (string)
- active (bool)

### AuditLog
- id (UUID)
- actor (string, nullable)
- report_id (FK)
- action (string)
- payload (json)
- created_at

## Public vs private fields
- **Public**: type, sanitized description, location_text, public_state, dates.
- **Private**: email, whatsapp, storage_key, notification errors.

## Recommended indexes
- Report: (approval_state, operational_state), (type), (created_at)
- Evidence: (report_id)
- Notification: (report_id, status)
- AuditLog: (report_id, created_at)

## State enums
- tech_state: not_started, submitted, received, failed
- approval_state: pending, approved, rejected
- operational_state: in_progress, resolved, unresolved
- public_state: received, in_progress, resolved, unresolved, hidden
