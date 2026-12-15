# Cloudinary upload endpoints

This change adds authenticated upload endpoints:

- `POST /api/uploads/image` — JPEG, PNG or WebP; maximum 8 MB; Cloudinary image delivery.
- `POST /api/uploads/resource` — PDF, DOC/DOCX, PPT/PPTX, XLS/XLSX or TXT; maximum 15 MB; Cloudinary raw delivery.

Both endpoints require the existing admin Bearer token and expect a multipart form field named `file`. They return `secure_url` (also repeated as `url`), `public_id`, `resource_type`, `original_filename` and `bytes`. The frontend stores `secure_url` in the existing `gallery.image_url` and `resources.file_url` columns, so no database migration is required.

## Runtime environment

Set these on the backend service only (never in the frontend):

- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`

The server needs outbound HTTPS access to Cloudinary. Install dependencies from `requirements.txt` and restart/redeploy the API after applying the backend changes.

## Security notes

Uploads are admin-only, extension and MIME-type checked, size-limited, and stored in separate Cloudinary folders. The API secret is read only by the backend. Provider error details are deliberately not returned to clients.

## Important deployment note

The legal-page editor writes the three existing site-content keys: `privacy_policy`, `cookie_policy`, and `terms_and_conditions`. The club must supply and approve the actual policy wording before publishing. Do not treat placeholder or generic wording as legal advice.
