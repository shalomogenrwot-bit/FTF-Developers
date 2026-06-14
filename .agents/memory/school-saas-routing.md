---
name: School SaaS dashboard routing
description: How the Express dashboard router must be mounted for both overview and school dashboard endpoints
---

The `dashboardRouter` in `artifacts/api-server/src/routes/dashboard.ts` defines two routes:
- `GET /schools/:schoolId/dashboard` → called at `/api/schools/:schoolId/dashboard`
- `GET /overview` → called at `/api/dashboard/overview`

**Why:** The generated Orval hooks expect these exact paths from the OpenAPI spec. Mounting only at `/dashboard` breaks the school dashboard; mounting only at `/` breaks the overview.

**How to apply:** In `routes/index.ts`, mount at BOTH paths:
```js
router.use("/dashboard", dashboardRouter);  // handles /api/dashboard/overview
router.use("/", dashboardRouter);           // handles /api/schools/:id/dashboard
```
