
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Package,
  ShoppingBag,
  Users,
  IndianRupee,
  Plus,
  ArrowRight
} from "lucide-react";

import Sidebar from "../components/Sidebar";
import API from "../services/api";

const Dashboard = () => {
  const [totalProducts, setTotalProducts] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const response = await API.get("/products");

        const products = Array.isArray(response.data)
          ? response.data
          : response.data.products || [];

        setTotalProducts(products.length);
      } catch (error) {
        console.error("Dashboard data error:", error);
      }
    };

    fetchDashboardData();
  }, []);

  return (
    <div className="admin-layout">
      <Sidebar />

      <main className="dashboard">

        <div className="dashboard-header">
          <div>
            <h1>Dashboard</h1>
            <p>Welcome to Lavie Admin Panel!</p>
          </div>

          <button
            className="add-product-btn"
            onClick={() => navigate("/add-product")}
          >
            <Plus size={18} />
            Add New Product
          </button>
        </div>

        {/* Dashboard Statistics */}
        <div className="stats">

          <div className="stat-card">
            <Package size={25} />
            <h3>Total Products</h3>
            <h2>{totalProducts}</h2>
          </div>

          <div className="stat-card">
            <ShoppingBag size={25} />
            <h3>Total Orders</h3>
            <h2>0</h2>
          </div>

          <div className="stat-card">
            <Users size={25} />
            <h3>Total Customers</h3>
            <h2>0</h2>
          </div>

          <div className="stat-card">
            <IndianRupee size={25} />
            <h3>Total Revenue</h3>
            <h2>₹0</h2>
          </div>

        </div>

        {/* Quick Actions */}
        <div className="quick-actions">

          <h2>Quick Actions</h2>

          <div className="quick-action-card">

            <div>
              <Package size={25} />
              <h3>Manage Products</h3>
              <p>Add, edit and manage your handbag collection.</p>
            </div>

            <button onClick={() => navigate("/products")}>
              View Products <ArrowRight size={16} />
            </button>

          </div>

          <div className="quick-action-card">

            <div>
              <ShoppingBag size={25} />
              <h3>Manage Orders</h3>
              <p>View and manage customer orders.</p>
            </div>

            <button onClick={() => navigate("/orders")}>
              View Orders <ArrowRight size={16} />
            </button>

          </div>

        </div>

      </main>
    </div>
  );
};

export default Dashboard;
