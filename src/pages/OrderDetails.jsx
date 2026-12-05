
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import API from "../services/api";
import "./OrderDetails.css";

function OrderDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const response = await API.get(`/orders/${id}`);
        setOrder(response.data);
      } catch (error) {
        console.error("Error fetching order:", error);
        alert("Failed to load order details");
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [id]);

  if (loading) return <p className="order-details-message">Loading order details...</p>;

  if (!order) {
    return (
      <div className="order-details-page">
        <p>Order not found.</p>
        <button onClick={() => navigate("/orders")}>
          Back to Orders
        </button>
      </div>
    );
  }

  return (
    <div className="order-details-page">
      <div className="order-details-header">
        <div>
          <h1>Order Details</h1>
          <p>Order ID: {order._id}</p>
        </div>

        <button onClick={() => navigate("/orders")}>
          <ArrowLeft size={18} />
          Back to Orders
        </button>
      </div>

      <div className="order-details-grid">
        <section className="order-detail-card">
          <h2>Customer Information</h2>
          <p><strong>Name:</strong> {order.customerName}</p>
          <p><strong>Email:</strong> {order.email}</p>
          <p><strong>Phone:</strong> {order.phone}</p>
          <p><strong>Address:</strong> {order.shippingAddress}</p>
        </section>

        <section className="order-detail-card">
          <h2>Order Information</h2>
          <p><strong>Order Date:</strong> {new Date(order.createdAt).toLocaleDateString("en-IN")}</p>
          <p><strong>Payment Method:</strong> {order.paymentMethod}</p>
          <p><strong>Payment Status:</strong> {order.paymentStatus}</p>
          <p><strong>Order Status:</strong> {order.orderStatus}</p>
        </section>
      </div>

      <section className="order-detail-card order-items-card">
        <h2>Ordered Products</h2>

        {order.items.map((item, index) => (
          <div className="order-item" key={item._id || index}>
            {item.product?.image && (
              <img src={item.product.image} alt={item.product.name} />
            )}

            <div className="order-item-info">
              <h3>{item.product?.name || "Product unavailable"}</h3>
              <p>Quantity: {item.quantity}</p>
              <p>Price: ₹{item.price}</p>
            </div>

            <strong>₹{item.price * item.quantity}</strong>
          </div>
        ))}

        <div className="order-total">
          <h3>Total Amount</h3>
          <h3>₹{order.totalAmount}</h3>
        </div>
      </section>
    </div>
  );
}

export default OrderDetails;
