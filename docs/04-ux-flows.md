# UX Flows

## 5-step wizard (citizen)
1) **Report type**
- Select type
- Validation: required

2) **Details + evidence**
- Description
- Optional photo/video upload
- Validation: minimum description length

3) **Location**
- Map pin + required text address
- Validation: lat/lng and text

4) **Contact + consent**
- Email and WhatsApp optional
- Consent checkbox required if contact provided

5) **Summary + submit**
- Confirm and submit

## Edge cases
- No contact: no notifications sent
- Large evidence: show error and retry
- Submit failure: tech_state failed and error message

## Suggested copy
- Confirmation: "Report received. ID: {id}"
- Error: "There was an error sending your report. Please try again"
- Consent: "I agree to be contacted about this report"

## Loading/error states
- Loading submit: disable button + spinner
- Validation error: inline
- Backend error: banner
