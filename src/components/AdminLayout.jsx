
import { useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";

function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
   <div className={`admin-layout ${sidebarOpen ? "sidebar-expanded" : "sidebar-collapsed"}`}>
  <Sidebar
    isOpen={sidebarOpen}
    onToggle={() => setSidebarOpen((prev) => !prev)}
  />

  <div className="admin-content">
    <Outlet />
  </div>
</div>
  );
}

export default AdminLayout;
