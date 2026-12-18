import { Outlet } from "react-router-dom";
import { SiteHeader } from "./SiteHeader";

export function AppLayout() {
  return (
    <div className="min-h-screen bg-cream font-body text-ink">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
      <SiteHeader />
      <main className="min-h-[calc(100vh-6rem)]">
        <Outlet />
      </main>
      </div>
    </div>
  );
}
