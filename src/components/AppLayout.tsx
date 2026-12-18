import { Outlet } from "react-router-dom";
import { SiteHeader } from "./SiteHeader";

export function AppLayout() {
  return (
    <div className="page-shell">
      <SiteHeader />
      <main className="app-main">
        <Outlet />
      </main>
    </div>
  );
}
