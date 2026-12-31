# SmartCourier Customer Portal

Customer web app (`ROLE_CUSTOMER`): book shipments, track own shipments, view invoices, own activity, support feedback, and profile. Customers never see employees, other customers, or login activity.

Part of the SmartCourier local Docker stack — see the [root README](../README.md) for full setup (backend containers, `.env`, sample data). This portal is local-only; there is no deployed/live URL.

```bash
npm install
npm run dev -- --port 5173 --strictPort   # http://localhost:5173
npm run build                             # tsc -b && vite build
npm run lint
```

API base defaults to `http://localhost:8080` (the API Gateway); override with `VITE_API_BASE_URL`. Admin/Super Admin use `frontend-admin` (`:5174`) and delivery agents use `frontend-agent` (`:5175`); agent and admin accounts are rejected here.
