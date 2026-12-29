import { Outlet } from "react-router-dom";
import { SiteHeader } from "./SiteHeader";

export function AppLayout() {
  return (
    <div className="app-shell min-h-screen font-body text-ink">
      <div className="header-wrap">
        <div className="page-container"><SiteHeader /></div>
      </div>
      <div className="page-container">
        <main className="min-h-[calc(100vh-10rem)]">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
