# Assessment 08 - Third-Party Integrations

## Integrations

### Email - Resend
- Sends transactional emails through the Resend API.
- Uses environment variables for API credentials.

### Object Storage - AWS S3
- Uploads files to an S3-compatible bucket.
- Stores file metadata in the database.
- Generates temporary presigned download URLs.
- Restricts downloads to the file owner.
- Upload size limited to 5 MB.

### Incoming Webhooks
- Verifies HMAC-SHA256 signatures.
- Uses constant-time signature comparison.
- Prevents duplicate events using unique provider/event IDs.
- Stores processed event IDs and payload hashes.

## Configuration

Configure these variables in your local .env file:
- RESEND_API_KEY
- EMAIL_FROM
- AWS_REGION
- AWS_ACCESS_KEY_ID
- AWS_SECRET_ACCESS_KEY
- S3_BUCKET_NAME
- INBOUND_WEBHOOK_SECRET

Never commit real credentials or .env files.

## API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST | /api/v1/integrations/email | Send email |
| POST | /api/v1/integrations/storage | Upload file |
| GET | /api/v1/integrations/storage/:id/download | Download URL |
| POST | /api/v1/inbound-webhooks/:provider | Receive webhook |

Integration endpoints require authentication.
Incoming webhooks use signature verification.

## Webhook Headers

- X-Event-Id: Unique event identifier
- X-Webhook-Signature: sha256=<HMAC-SHA256 hex digest>

The signature is calculated over the exact raw request body.

## Database

- integration_events stores provider event IDs and payload hashes.
- stored_files stores uploaded file metadata and ownership.

## Testing

Run:
npm run build
npm test

Tests cover valid signatures, duplicate events, invalid signatures, missing event IDs, and unauthenticated requests.

## Limitations

- Live email and storage operations require valid provider credentials.
- Webhook events are verified and recorded; provider-specific business actions are not implemented.
- Payment integration was unnecessary because the application has no subscription or payment plans.
