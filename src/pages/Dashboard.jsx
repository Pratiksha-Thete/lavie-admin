
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

import {
  Package,
  ShoppingBag,
  Users,
  IndianRupee,
  Plus,
  ArrowRight,
} from "lucide-react";

import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  LineChart,
  Line
} from "recharts";

import API from "../services/api";

import "./Dashboard.css";

const COLORS = [
  "#b77b46",
  "#0b1a2e",
  "#d9b895",
  "#8b9aab",
  "#c9c1b5"
];

const ORDER_STATUSES = [
  "Pending",
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled"
];

const Dashboard = () => {
  const [totalProducts, setTotalProducts] = useState(0);
  const [totalOrders, setTotalOrders] = useState(0);
  const [totalCustomers, setTotalCustomers] = useState(0);
  const [recentOrders, setRecentOrders] = useState([]);
  const [orders, setOrders] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDashboardData = async () => {
      const results = await Promise.allSettled([
        API.get("/products"),
        API.get("/orders"),
        API.get("/users/customers")
      ]);

      // Products
      if (results[0].status === "fulfilled") {
        const data = results[0].value.data;
        const products = Array.isArray(data)
          ? data
          : data.products || [];

        setTotalProducts(products.length);
      } else {
        console.error("Products error:", results[0].reason);
      }

      // Orders
      if (results[1].status === "fulfilled") {
        const data = results[1].value.data;
        const allOrders = Array.isArray(data)
          ? data
          : data.orders || [];

        const sortedOrders = [...allOrders].sort(
          (a, b) =>
            new Date(b.createdAt) - new Date(a.createdAt)
        );

        setOrders(allOrders);
        setTotalOrders(allOrders.length);
        setRecentOrders(sortedOrders.slice(0, 5));
      } else {
        console.error("Orders error:", results[1].reason);
      }

      // Customers
      if (results[2].status === "fulfilled") {
        const data = results[2].value.data;
        const customers = Array.isArray(data)
          ? data
          : data.customers || [];

        setTotalCustomers(customers.length);
      } else {
        console.error("Customers error:", results[2].reason);
      }
    };

    fetchDashboardData();
  }, []);

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };

  const formatAmount = (amount) => {
    return `₹${Number(amount || 0).toLocaleString("en-IN", {
      maximumFractionDigits: 0
    })}`;
  };

  const getStatusClass = (status) => {
    return (status || "pending")
      .toLowerCase()
      .replace(/\s+/g, "-");
  };

  // Delivered order value
  const deliveredRevenue = orders
    .filter(
      (order) => order.orderStatus === "Delivered"
    )
    .reduce(
      (total, order) => total + Number(order.totalAmount || 0),
      0
    );

  // Order status chart
  const orderStatusData = ORDER_STATUSES.map((status) => ({
    name: status,
    value: orders.filter(
      (order) => order.orderStatus === status
    ).length
  }));

  // Last six months
  const getLastSixMonths = () => {
    const months = [];
    const today = new Date();

    for (let i = 5; i >= 0; i--) {
      const date = new Date(
        today.getFullYear(),
        today.getMonth() - i,
        1
      );

      months.push({
        month: date.toLocaleDateString("en-IN", {
          month: "short"
        }),
        year: date.getFullYear(),
        monthIndex: date.getMonth()
      });
    }

    return months;
  };

  const monthlyData = getLastSixMonths().map((month) => {
    const monthOrders = orders.filter((order) => {
      if (!order.createdAt) return false;

      const date = new Date(order.createdAt);

      return (
        date.getMonth() === month.monthIndex &&
        date.getFullYear() === month.year
      );
    });

    const monthlyRevenue = monthOrders
      .filter((order) => order.orderStatus === "Delivered")
      .reduce(
        (total, order) =>
          total + Number(order.totalAmount || 0),
        0
      );

    return {
      month: month.month,
      revenue: monthlyRevenue,
      orders: monthOrders.length
    };
  });

  const hasOrderStatusData = orderStatusData.some(
    (item) => item.value > 0
  );

  return (
    <div className="admin-layout">

      <main className="dashboard">

        {/* Dashboard Header */}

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

        {/* Statistics */}

        <div className="stats">

          <div className="stat-card">
            <Package size={25} />
            <h3>Total Products</h3>
            <h2>{totalProducts}</h2>
          </div>

          <div className="stat-card">
            <ShoppingBag size={25} />
            <h3>Total Orders</h3>
            <h2>{totalOrders}</h2>
          </div>

          <div className="stat-card">
            <Users size={25} />
            <h3>Total Customers</h3>
            <h2>{totalCustomers}</h2>
          </div>

          <div className="stat-card">
            <IndianRupee size={25} />
            <h3>Delivered Order Value</h3>
            <h2>{formatAmount(deliveredRevenue)}</h2>
          </div>

        </div>

        {/* Analytics Charts */}

        <section className="analytics-section">

          <div className="analytics-heading">
            <h2>Store Analytics</h2>
            <p>Understand your store performance at a glance.</p>
          </div>

          <div className="analytics-grid">

            {/* Order Status Donut Chart */}

            <div className="chart-card">
              <div className="chart-header">
                <h3>Order Status</h3>
                <p>Distribution of customer orders</p>
              </div>

              {hasOrderStatusData ? (
                <ResponsiveContainer width="100%" height={280}>
                  <PieChart>
                    <Pie
                      data={orderStatusData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="45%"
                      innerRadius={65}
                      outerRadius={95}
                      paddingAngle={3}
                    >
                      {orderStatusData.map((entry, index) => (
                        <Cell
                          key={entry.name}
                          fill={COLORS[index % COLORS.length]}
                        />
                      ))}
                    </Pie>

                    <Tooltip />

                    <Legend
                      verticalAlign="bottom"
                      height={35}
                    />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="chart-empty">
                  <ShoppingBag size={30} />
                  <p>No order data available yet.</p>
                </div>
              )}
            </div>

            {/* Monthly Revenue Bar Chart */}

            <div className="chart-card">
              <div className="chart-header">
                <h3>Monthly Revenue</h3>
                <p>Delivered order value by order date</p>
              </div>

              <ResponsiveContainer width="100%" height={280}>
                <BarChart
                  data={monthlyData}
                  margin={{
                    top: 15,
                    right: 10,
                    left: 0,
                    bottom: 5
                  }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#e9e2d9"
                  />

                  <XAxis
                    dataKey="month"
                    tick={{ fill: "#777", fontSize: 12 }}
                  />

                  <YAxis
                    tick={{ fill: "#777", fontSize: 12 }}
                    tickFormatter={(value) =>
                      value >= 1000
                        ? `₹${value / 1000}k`
                        : `₹${value}`
                    }
                  />

                  <Tooltip
                    formatter={(value) => [
                      formatAmount(value),
                      "Delivered Order Value"
                    ]}
                  />

                  <Bar
                    dataKey="revenue"
                    fill="#b77b46"
                    radius={[6, 6, 0, 0]}
                    barSize={32}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Monthly Orders Line Chart */}

            <div className="chart-card monthly-orders-chart">
              <div className="chart-header">
                <h3>Monthly Orders</h3>
                <p>Number of orders received in the last six months</p>
              </div>

              <ResponsiveContainer width="100%" height={280}>
                <LineChart
                  data={monthlyData}
                  margin={{
                    top: 15,
                    right: 15,
                    left: 0,
                    bottom: 5
                  }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#e9e2d9"
                  />

                  <XAxis
                    dataKey="month"
                    tick={{ fill: "#777", fontSize: 12 }}
                  />

                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: "#777", fontSize: 12 }}
                  />

                  <Tooltip />

                  <Line
                    type="monotone"
                    dataKey="orders"
                    name="Orders"
                    stroke="#0b1a2e"
                    strokeWidth={3}
                    dot={{
                      r: 5,
                      fill: "#b77b46",
                      strokeWidth: 2
                    }}
                    activeDot={{ r: 7 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

          </div>
        </section>

        {/* Recent Orders */}

        <section className="recent-orders-section">

          <div className="recent-orders-header">
            <div>
              <h2>Recent Orders</h2>
              <p>Latest customer orders from your store.</p>
            </div>

            <button
              className="view-all-orders"
              onClick={() => navigate("/orders")}
            >
              View All Orders
              <ArrowRight size={16} />
            </button>
          </div>

          <div className="recent-orders-table-wrapper">

            <table className="recent-orders-table">

              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Date</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {recentOrders.length > 0 ? (
                  recentOrders.map((order) => (

                    <tr key={order._id}>

                      <td className="order-id">
                        #{order._id.slice(-6).toUpperCase()}
                      </td>

                      <td>
                        {order.customerName || "Customer"}
                      </td>

                      <td>
                        {formatDate(order.createdAt)}
                      </td>

                      <td className="order-amount">
                        {formatAmount(order.totalAmount)}
                      </td>

                      <td>
                        <span
                          className={`order-status ${getStatusClass(
                            order.orderStatus
                          )}`}
                        >
                          {order.orderStatus || "Pending"}
                        </span>
                      </td>

                      <td>
                        <button
                          className="view-order-btn"
                          onClick={() =>
                            navigate(`/order-details/${order._id}`)
                          }
                        >
                          View
                        </button>
                      </td>

                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="no-orders">
                      <ShoppingBag size={28} />
                      <p>No orders available yet.</p>
                    </td>
                  </tr>
                )}
              </tbody>

            </table>

          </div>
        </section>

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
