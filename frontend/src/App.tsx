/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Layout } from "./components/Layout";
import { Home } from "./pages/Home";
import { Landing } from "./pages/Landing";
import { Clubs } from "./pages/Clubs";
import { ClubDetail } from "./pages/ClubDetail";
import { Leaderboard } from "./pages/Leaderboard";
import { Events } from "./pages/Events";
import { TenantProvider, useTenant } from "./tenancy/TenantContext";
import { InvalidTenant } from "./components/InvalidTenant";
import { RequireFeature } from "./features/RequireFeature";
import { AdminDashboard } from "./pages/AdminDashboard";
import { RequireAdmin } from "./admin/RequireAdmin";
import { SuperAdminDashboard } from "./pages/SuperAdminDashboard";
import { RequireSuperAdmin } from "./admin/RequireSuperAdmin";
import { useUserProfile } from "./auth/useUserProfile";

function AppRoutes() {
  const tenant = useTenant();
  const user = useUserProfile();
  if (tenant.status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="bg-school-paper border-2 border-stone-200 rounded-2xl px-6 py-4 shadow-[4px_4px_0px_0px_rgba(231,229,228,1)] font-semibold text-stone-700">
          Loading tenant…
        </div>
      </div>
    );
  }

  if (tenant.status === "invalid") {
    if (user.status !== "ready") return <Landing reason={tenant.reason} />;
    return <InvalidTenant reason={tenant.reason} />;
  }
  if (tenant.status === "error") return <InvalidTenant reason="Unexpected error while loading tenant." />;

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/app" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="clubs" element={<Clubs />} />
          <Route path="clubs/:id" element={<ClubDetail />} />
          <Route
            path="admin"
            element={
              <RequireAdmin>
                <AdminDashboard />
              </RequireAdmin>
            }
          />
          <Route
            path="super-admin"
            element={
              <RequireSuperAdmin>
                <SuperAdminDashboard />
              </RequireSuperAdmin>
            }
          />
          <Route
            path="leaderboard"
            element={
              <RequireFeature feature="leaderboard">
                <Leaderboard />
              </RequireFeature>
            }
          />
          <Route
            path="events"
            element={
              <RequireFeature feature="events">
                <Events />
              </RequireFeature>
            }
          />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default function App() {
  return (
    <TenantProvider>
      <AppRoutes />
    </TenantProvider>
  );
}
