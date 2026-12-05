
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import API from "../services/api";
import "./Customers.css";

function Customers() {
  const navigate = useNavigate();

  const [customers, setCustomers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [customerResponse, orderResponse] = await Promise.all([
          API.get("/users/customers"),
          API.get("/orders")
        ]);

        setCustomers(customerResponse.data);
        setOrders(orderResponse.data);
      } catch (error) {
        console.error("Error fetching customers:", error);
        alert("Failed to load customers");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const getCustomerOrders = (email) => {
    return orders.filter(
      (order) => order.email?.toLowerCase() === email?.toLowerCase()
    );
  };

  const getTotalSpent = (email) => {
    return getCustomerOrders(email)
      .filter((order) => order.orderStatus !== "Cancelled")
      .reduce((total, order) => total + order.totalAmount, 0);
  };

  return (
    <div className="customers-page">
      <div className="customers-header">
        <div>
          <h1>Customers Management</h1>
          <p>View registered customers and their order history.</p>
        </div>

        <button onClick={() => navigate("/")}>
          <ArrowLeft size={18} />
          Back to Dashboard
        </button>
      </div>

      <div className="customer-stats">
        <div className="customer-stat-card">
          <h3>Total Customers</h3>
          <h2>{customers.length}</h2>
        </div>

        <div className="customer-stat-card">
          <h3>Total Orders</h3>
          <h2>{orders.length}</h2>
        </div>
      </div>

      {loading ? (
        <p>Loading customers...</p>
      ) : customers.length === 0 ? (
        <p className="empty-customers">No customers registered yet.</p>
      ) : (
        <div className="customers-table-container">
          <table className="customers-table">
            <thead>
              <tr>
                <th>Customer Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Total Orders</th>
                <th>Total Spent</th>
                <th>Registration Date</th>
              </tr>
            </thead>

            <tbody>
              {customers.map((customer) => {
                const customerOrders = getCustomerOrders(customer.email);

                return (
                  <tr key={customer._id}>
                    <td>{customer.name}</td>
                    <td>{customer.email}</td>
                    <td>{customer.phone}</td>
                    <td>{customerOrders.length}</td>
                    <td>₹{getTotalSpent(customer.email)}</td>
                    <td>
                      {new Date(customer.createdAt).toLocaleDateString("en-IN")}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default Customers;
