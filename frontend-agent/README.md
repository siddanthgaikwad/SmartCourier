# SmartCourier Delivery Agent Portal

Separate portal for `ROLE_DELIVERY_AGENT` only (customers use `frontend-user` :5173, Admin/Super Admin use `frontend-admin` :5174).

```bash
npm install
npm run dev   # http://localhost:5175/login
```

Agent accounts are created by an Admin in the Admin Portal; there is no self-signup. API base defaults to `http://localhost:8080` (override with `VITE_API_BASE_URL`).
