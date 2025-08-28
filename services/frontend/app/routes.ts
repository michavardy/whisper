// app/routes.ts
import type { RouteConfig } from "@react-router/dev/routes";

export default [
  {
    path: "/",
    file: "routes/landing.tsx", // points to app/routes/landing.tsx
  },
  {
    path: "/registration",
    file: "routes/registration.tsx", // registration page
  },
  {
    path: "/login",
    file: "routes/login.tsx", // registration page
  },
  {
    path: "/dashboard",
    file: "routes/dashboard.tsx", // Main user page
  },
] satisfies RouteConfig;