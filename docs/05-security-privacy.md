# Security and privacy

## Basic threats
- Automated spam
- Public list scraping
- Accidental PII exposure
- Upload abuse

## Mitigations
- Rate limiting per IP
- Text sanitization
- Strict DTO validation
- Optional captcha on report creation
- File size/type limits

## PII handling
- PII fields only in backoffice API
- Separate DTOs for public vs admin
- Evidence never public

## Retention (proposal)
- PII: 12 months
- Evidence: 12 months
- Logs: 6 months
