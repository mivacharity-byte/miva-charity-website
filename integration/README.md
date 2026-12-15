# Backend deployment CORS change

The handover document notes that the deployed backend did not configure CORS. Local development is handled through Vite's `/api` proxy. For a production frontend hosted on a different origin, add `backend-cors-snippet.py` to `backend/main.py` and deploy the backend.

In the backend host's environment variables, set `FRONTEND_ORIGINS` to a comma-separated allow-list, for example:

```text
https://your-production-frontend.example,https://your-preview-frontend.example
```

Do not use `*` for production. JWT requests use the Authorization header, so cookie credentials are not enabled.
