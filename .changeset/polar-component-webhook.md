---
"@convex-dev/polar": minor
---

Mount the Polar component with `httpPrefix: "/polar"` and bind `POLAR_WEBHOOK_SECRET` to serve signed product and subscription webhooks at `/polar/events`. Apps with custom callbacks can continue using `polar.registerRoutes`. (#125)
