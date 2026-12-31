# SmartCourier Admin Portal

Admin console for `ROLE_ADMIN` and `ROLE_SUPER_ADMIN`:

- **Super Admin (CEO):** view-only oversight — dashboard, reports/income, activity, feedback, tracking lookup — and creates Admin accounts.
- **Admin:** runs daily operations — creates delivery agents, manages customers/agents, assigns deliveries, updates status, resolves support feedback, exports reports.

Part of the SmartCourier local Docker stack — see the [root README](../README.md) for full setup (backend containers, `.env`, Super Admin login, sample data). This portal is local-only; there is no deployed/live URL.

```bash
npm install
npm run dev -- --port 5174 --strictPort   # http://localhost:5174
npm run build                             # tsc -b && vite build
npm run lint
```

API base defaults to `http://localhost:8080` (the API Gateway); override with `VITE_API_BASE_URL`. Customers use `frontend-user` (`:5173`) and delivery agents use `frontend-agent` (`:5175`); backend admin endpoints enforce Admin/Super Admin roles.
