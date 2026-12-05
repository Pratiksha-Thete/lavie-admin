
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Users,
  LogOut
} from "lucide-react";

import { Link, useNavigate } from "react-router-dom";
import "./Sidebar.css";
const Sidebar = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("adminUser");

    navigate("/login", { replace: true });
  };

  return (
    <aside className="sidebar">
      <h2>LAVIE ADMIN</h2>

      <nav>
        <Link to="/">
          <LayoutDashboard size={18} />
          Dashboard
        </Link>

        <Link to="/products">
          <Package size={18} />
          Products
        </Link>

        <Link to="/orders">
          <ShoppingBag size={18} />
          Orders
        </Link>

        <Link to="/users">
          <Users size={18} />
          Customers
        </Link>
      </nav>

      <button className="sidebar-logout" onClick={handleLogout}>
        <LogOut size={18} />
        Logout
      </button>
    </aside>
  );
};

export default Sidebar;
