import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function Auth({ onAuthSuccess }) {
  const [isRegister, setIsRegister] = useState(false);

  // Login / User fields
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Vendor shop profile fields (matching Admin Dashboard)
  const [businessName, setBusinessName] = useState("");
  const [ownerName, setOwnerName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [commissionRate, setCommissionRate] = useState(20);
  const [isVerified, setIsVerified] = useState(false);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (isRegister) {
        // Single call: backend creates both the User login and the Vendor profile
        const authRes = await api.post("/auth/register", {
          name: ownerName || businessName,
          businessName,
          ownerName,
          email,
          phone,
          city,
          commissionRate: Number(commissionRate),
          isVerified,
          password,
          role: "vendor",
        });

        const { token, user } = authRes.data;
        if (!token) {
          setIsRegister(false);
          setError("Account and vendor profile created! Please sign in now.");
          return;
        }

        localStorage.setItem("vendor_token", token);
        const loggedUser = user || {
          name: ownerName || businessName,
          email,
          phone,
        };
        localStorage.setItem("vendor_user", JSON.stringify(loggedUser));
        onAuthSuccess(loggedUser);
        navigate("/");
      } else {
        // Sign In
        const res = await api.post("/auth/login", { email, password });
        const { token, user } = res.data;

        localStorage.setItem("vendor_token", token);
        localStorage.setItem(
          "vendor_user",
          JSON.stringify(user || { email })
        );
        onAuthSuccess(user || { email });
        navigate("/");
      }
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        err.response?.data?.error ||
        (isRegister
          ? "Could not complete vendor registration."
          : "Invalid email or password. Please try again.");
      console.error("Auth error:", err.response?.data || err.message);
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="glass-card">
        <h2 style={{ marginBottom: "6px", color: "#064e3b" }}>
          {isRegister ? "Register New Vendor" : "Vendor Sign In"}
        </h2>
        <p style={{ marginBottom: "18px", color: "#4b5563", fontSize: "0.92rem" }}>
          {isRegister
            ? "Create your vendor login and shop profile."
            : "Manage incoming laundry pickups and update order statuses."}
        </p>

        {error && (
          <p style={{ color: "#dc2626", marginBottom: "12px", fontSize: "0.9rem" }}>
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit}>
          {isRegister && (
            <>
              <div className="form-group">
                <label>Business / Shop Name</label>
                <input
                  type="text"
                  className="form-control"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder="e.g. Sparkle Wash Hub"
                  required
                />
              </div>

              <div className="form-group">
                <label>Owner Name</label>
                <input
                  type="text"
                  className="form-control"
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                  placeholder="Owner full name"
                  required
                />
              </div>
            </>
          )}

          <div className="form-group">
            <label>{isRegister ? "Owner Email" : "Email"}</label>
            <input
              type="email"
              className="form-control"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="owner@example.com"
              required
            />
          </div>

          {isRegister && (
            <>
              <div className="form-group">
                <label>Owner Phone</label>
                <input
                  type="tel"
                  className="form-control"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. 9876543210"
                  required
                />
              </div>

              <div className="form-group">
                <label>City</label>
                <input
                  type="text"
                  className="form-control"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g. Hyderabad"
                  required
                />
              </div>

              <div className="form-group">
                <label>Commission Rate (%)</label>
                <input
                  type="number"
                  className="form-control"
                  value={commissionRate}
                  onChange={(e) => setCommissionRate(e.target.value)}
                  min="0"
                  max="100"
                  required
                />
              </div>

              <div
                className="form-group"
                style={{ display: "flex", alignItems: "center", gap: "8px" }}
              >
                <input
                  id="verifiedVendor"
                  type="checkbox"
                  checked={isVerified}
                  onChange={(e) => setIsVerified(e.target.checked)}
                />
                <label
                  htmlFor="verifiedVendor"
                  style={{ marginBottom: 0, fontWeight: 500 }}
                >
                  Verified Vendor
                </label>
              </div>
            </>
          )}

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              className="form-control"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: "100%", marginTop: "8px" }}
            disabled={loading}
          >
            {loading
              ? isRegister
                ? "Registering..."
                : "Signing in..."
              : isRegister
              ? "Register Vendor"
              : "Sign In"}
          </button>
        </form>

        <p
          style={{
            marginTop: "16px",
            textAlign: "center",
            fontSize: "0.9rem",
            color: "#4b5563",
          }}
        >
          {isRegister ? "Already have an account? " : "First time signing in? "}
          <button
            type="button"
            onClick={() => {
              setIsRegister(!isRegister);
              setError("");
            }}
            style={{
              background: "none",
              border: "none",
              color: "#059669",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            {isRegister ? "Sign In" : "Create Account"}
          </button>
        </p>
      </div>
    </div>
  );
}

export default Auth;