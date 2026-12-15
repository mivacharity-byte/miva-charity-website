# MIVA Charity & Volunteering Club — React frontend

React/Vite frontend for the MIVA Charity & Volunteering Club website and its admin area.

## Run locally (Windows PowerShell)

```powershell
cd frontend
Copy-Item .env.example .env
npm install
npm run assets:download
npm run dev
```

Open `http://localhost:5173`.

The Figma homepage asset downloader is retained at `scripts/download-figma-assets.mjs`. The source ZIP supplied for this update did not include the previously downloaded files in `public/assets`; if you already have those files in your local project, copy that `public/assets` folder into this project. Otherwise, try `npm run assets:download` while the temporary Figma asset links remain active.

## Routes

### Public website
- `/` Home
- `/about`
- `/events` and `/events/:id`
- `/news` and `/news/:id`
- `/gallery`
- `/resources`
- `/contact`
- `/privacy`
- `/cookies`
- `/terms`

### Admin
- `/admin/login`
- `/admin` Dashboard
- `/admin/news`
- `/admin/events`
- `/admin/executives`
- `/admin/gallery`
- `/admin/resources`
- `/admin/settings`

Admin event/news/gallery/resource create and edit forms are available under their respective admin sections. The admin area uses the existing login token and protected API request helper.

## API connection

During local development, Vite proxies `/api` and `/health` to `https://miva-charity-api.rumptycloud.app`.

Set `VITE_API_PROXY_TARGET` in `.env` to use a different development API. For production, set `VITE_API_BASE_URL` to the API origin and configure FastAPI CORS to allow the deployed frontend origin.

## Current backend integration limits

The current frontend service layer provides public reads for events, news, gallery, resources, site content and current executives; admin login/current-admin checks; and create/update/delete calls for events, news, gallery items and resources.

The current API integration supplied with the source does not define binary image/file upload, executive create/update/delete, password-reset, or site-settings update methods. Accordingly:
- Image and file fields in admin forms accept URLs rather than uploading local files.
- The Executives admin screen currently displays the current roster; it is not yet an editable/reorderable roster.
- Settings currently displays the API limitation rather than pretending changes can be saved.
- The password recovery screen explains the missing reset workflow rather than claiming to send an email.

These are backend integration gaps, not working actions hidden behind the UI. Add the corresponding backend endpoints before enabling those workflows.

## Build

```powershell
npm run build
```

The build command was not run successfully in the preparation environment because dependencies could not be installed there. Run `npm install` and then `npm run build` on your Windows machine to verify the local environment.
