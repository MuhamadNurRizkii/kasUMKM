import { Outlet } from "react-router";
import Sidebar from "./Sidebar";
import Header from "./Header";

export default function MainLayout({ children }) {
  return (
    <div className="bg-surface font-sans text-on-surface antialiased min-h-screen selection:bg-secondary-container selection:text-on-secondary-container">
      {/* Sidebar navigation */}
      <Sidebar />

      {/* Main Container offset by sidebar width (230px) */}
      <div className="pl-[230px]">
        {/* Header bar */}
        <Header />

        {/* Dynamic page content */}
        <main className="w-full pt-16 bg-surface min-h-screen px-8 py-6">
          {children || <Outlet />}
        </main>
      </div>
    </div>
  );
}
