import { useEffect, useState } from "react";
import api from "../services/api";

const STATUS_OPTIONS = [
  "Pending",
  "Accepted",
  "Picked Up",
  "Washing",
  "Ready",
  "Delivered",
];

function Dashboard() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState("");

  const fetchOrders = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/orders");
      const data = Array.isArray(res.data) ? res.data : res.data.orders || [];
      setOrders(data);
    } catch (err) {
      setError("Could not load orders. Please refresh or check your connection.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleStatusChange = async (orderId, newStatus) => {
    setUpdatingId(orderId);
    const payload = { orderStatus: newStatus, status: newStatus };

    const attempts = [
      () => api.patch(`/orders/${orderId}/status`, payload),
      () => api.put(`/orders/${orderId}/status`, payload),
      () => api.patch(`/orders/${orderId}`, payload),
      () => api.put(`/orders/${orderId}`, payload),
    ];

    let lastErr = null;
    for (const call of attempts) {
      try {
        await call();
        setOrders((prev) =>
          prev.map((o) => (o._id === orderId ? { ...o, status: newStatus } : o))
        );
        setUpdatingId(null);
        return;
      } catch (err) {
        lastErr = err;
        const code = err.response?.status;
        if (code && code !== 404 && code !== 405) break;
      }
    }

    const msg =
      lastErr?.response?.data?.message ||
      lastErr?.response?.data?.error ||
      `HTTP ${lastErr?.response?.status || "Error"}: Failed to update order status.`;
    alert(msg);
    setUpdatingId(null);
  };

  const pendingCount = orders.filter(
    (o) => (o.status || "Pending").toLowerCase() === "pending"
  ).length;
  const deliveredCount = orders.filter(
    (o) => (o.status || "").toLowerCase() === "delivered"
  ).length;

  return (
    <div className="container">
      <div
        className="glass-card"
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "12px",
        }}
      >
        <div>
          <h1 style={{ fontSize: "1.6rem", color: "#064e3b" }}>
            Incoming Laundry Orders
          </h1>
          <p style={{ color: "#4b5563", fontSize: "0.95rem" }}>
            Track pickups and update order progress in real time.
          </p>
        </div>
        <button
          className="btn btn-primary"
          onClick={fetchOrders}
          disabled={loading}
        >
          {loading ? "Refreshing..." : "Refresh Orders"}
        </button>
      </div>

      <div className="stats-grid">
        <div className="glass-card stat-card">
          <div className="stat-value">{orders.length}</div>
          <div className="stat-label">Total Orders</div>
        </div>
        <div className="glass-card stat-card">
          <div className="stat-value">{pendingCount}</div>
          <div className="stat-label">Pending Pickups</div>
        </div>
        <div className="glass-card stat-card">
          <div className="stat-value">{deliveredCount}</div>
          <div className="stat-label">Delivered</div>
        </div>
      </div>

      <div className="glass-card">
        {error && (
          <p style={{ color: "#dc2626", marginBottom: "12px" }}>{error}</p>
        )}
        {loading ? (
          <p>Loading orders...</p>
        ) : orders.length === 0 ? (
          <p style={{ color: "#4b5563" }}>No orders yet.</p>
        ) : (
          <div className="orders-grid">
            {orders.map((order) => (
              <div key={order._id} className="order-card">
                <div className="order-header">
                  <strong>#{order._id.slice(-6).toUpperCase()}</strong>
                  <span className="badge">{order.status || "Pending"}</span>
                </div>
                <p style={{ fontSize: "0.9rem" }}>
                  <strong>Address:</strong> {order.pickupAddress || "N/A"}
                </p>
                <p style={{ fontSize: "0.9rem" }}>
                  <strong>Pickup:</strong> {order.pickupDate || "—"}{" "}
                  {order.pickupTime || ""}
                </p>
                <p style={{ fontSize: "0.9rem" }}>
                  <strong>Total:</strong> ₹{order.totalAmount ?? order.total ?? 0}
                </p>
                <div
                  className="form-group"
                  style={{ marginBottom: 0, marginTop: "6px" }}
                >
                  <label style={{ fontSize: "0.82rem" }}>Update Status</label>
                  <select
                    className="form-control"
                    value={order.status || "Pending"}
                    disabled={updatingId === order._id}
                    onChange={(e) =>
                      handleStatusChange(order._id, e.target.value)
                    }
                  >
                    {STATUS_OPTIONS.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Dashboard;