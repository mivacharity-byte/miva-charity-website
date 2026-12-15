# MIVA Charity website — Cloudinary upload + legal page patch

This package contains the updated frontend and the backend files required for the new upload API.

## What's included

### Frontend (`frontend/`)
- Admin Gallery editor accepts JPEG, PNG and WebP uploads and shows an uploaded-image preview.
- Admin Resources editor accepts PDF, DOC/DOCX, PPT/PPTX, XLS/XLSX and TXT uploads and shows the uploaded file link.
- Uploads are sent to the API with the existing admin Bearer token; the returned Cloudinary `secure_url` is saved in the existing database URL fields.
- New Admin → Legal Pages screen creates/updates `privacy_policy`, `cookie_policy` and `terms_and_conditions` site-content entries.
- Public legal pages render saved text as paragraphs and show a helpful empty state if no policy has been entered.

### Backend (`backend/`)
- Adds admin-only `POST /api/uploads/image` and `POST /api/uploads/resource` endpoints.
- Adds Cloudinary Python SDK to requirements and registers the uploads router in `main.py`.
- Images: JPEG/PNG/WebP, max 8 MB. Documents: PDF/DOC/DOCX/PPT/PPTX/XLS/XLSX/TXT, max 15 MB.
- The Cloudinary API secret remains on the backend only.
- Existing gallery/resources tables and API schemas are unchanged; no database migration is needed.

## Apply the backend changes

Copy the files in this package's `backend/` folder into the corresponding paths in the backend repository, replacing `backend/main.py` and `backend/requirements.txt` and adding `backend/routers/uploads.py`.

The API runtime must install `cloudinary>=1.41,<2` from requirements and redeploy/restart.

The following variables must exist in the backend service's runtime environment (not the frontend hosting environment):

- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`

The values are read at request time; the API secret is never sent to the browser. Do not commit `.env` or secret values to Git.

## Apply the frontend

Replace the deployed frontend source with the contents of this package's `frontend/` folder, preserving the hosting provider's existing `VITE_API_BASE_URL` configuration. Build and deploy the frontend after the backend endpoints are live.

## Test checklist after deployment

1. Sign in as an admin; sign out and verify upload endpoints reject unauthenticated requests.
2. Upload a JPEG, PNG and WebP to Gallery; verify each entry saves and its image appears on `/gallery` and the About page.
3. Try an unsupported file and an oversized file; verify the API rejects them with a clear message.
4. Upload a PDF and a DOCX to Resources; verify public resource links open/download.
5. Edit and delete gallery/resource entries; verify public pages update.
6. Save all three legal pages in Admin → Legal Pages; verify `/privacy`, `/cookies` and `/terms` show the saved text.
7. Verify refreshes preserve content and no Cloudinary secret appears in frontend source or browser requests.

## Legal text warning

The legal editor is functional, but the club must supply and approve its actual Privacy Policy, Cookie Policy and Terms & Conditions. The patch intentionally does not invent details about data collected, cookies used, retention, third-party processors, contact details or legal obligations. Until approved wording is entered, the public pages show a preparation message rather than fabricated policy text.

## Validation status

- Python source syntax check passed (`compileall`).
- A production frontend build could not be run in this environment because npm dependency installation timed out; `vite` was therefore unavailable. Run `npm install` and `npm run build` in the frontend folder before deployment.
- No live Cloudinary upload or database write has been tested here.
- The GitHub integration rejected branch creation with HTTP 403, so these files have not been pushed, merged or deployed. `main` remains untouched.
