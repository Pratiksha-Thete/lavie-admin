
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Users,
  LogOut,
  ChevronLeft,
  ChevronRight
} from "lucide-react";

import { Link, useNavigate, useLocation } from "react-router-dom";
import "./Sidebar.css";

const Sidebar = ({ isOpen, onToggle }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("adminUser");
    navigate("/login", { replace: true });
  };

  const isActive = (path) => location.pathname === path;

  return (
    <>
      {isOpen && (
        <div
          className="sidebar-overlay"
          onClick={onToggle}
        />
      )}

      <aside className={`sidebar ${isOpen ? "sidebar-open" : "sidebar-closed"}`}>

        <div className="sidebar-header">
          {isOpen && <h2>LAVIE ADMIN</h2>}

          <button
            className="sidebar-toggle-btn"
            onClick={onToggle}
            aria-label="Toggle sidebar"
          >
            {isOpen ? (
              <ChevronLeft size={20} />
            ) : (
              <ChevronRight size={20} />
            )}
          </button>
        </div>

        <nav>
          <Link to="/" className={isActive("/") ? "active" : ""}>
            <LayoutDashboard size={20} />
            {isOpen && <span>Dashboard</span>}
          </Link>

          <Link to="/products" className={isActive("/products") ? "active" : ""}>
            <Package size={20} />
            {isOpen && <span>Products</span>}
          </Link>

          <Link to="/orders" className={isActive("/orders") ? "active" : ""}>
            <ShoppingBag size={20} />
            {isOpen && <span>Orders</span>}
          </Link>

          <Link to="/users" className={isActive("/users") ? "active" : ""}>
            <Users size={20} />
            {isOpen && <span>Customers</span>}
          </Link>
        </nav>

        <button className="sidebar-logout" onClick={handleLogout}>
          <LogOut size={20} />
          {isOpen && <span>Logout</span>}
        </button>

      </aside>
    </>
  );
};

export default Sidebar;
