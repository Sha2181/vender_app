import { Link, useNavigate, useLocation } from "react-router-dom";

function Navbar({ user, onLogout }) {
  const navigate = useNavigate();
  const location = useLocation();
  const isAuthPage = location.pathname === "/auth";

  const handleLogout = () => {
    onLogout();
    navigate("/auth");
  };

  return (
    <nav
      className="navbar"
      style={!user && isAuthPage ? { justifyContent: "center" } : undefined}
    >
      <Link to="/" className="nav-brand">
        Hyperlocal Vendor Portal
      </Link>
      {user ? (
        <div className="nav-links">
          <Link to="/">Orders</Link>
          <button className="btn btn-outline" onClick={handleLogout}>
            Logout ({user.name || user.email})
          </button>
        </div>
      ) : (
        !isAuthPage && (
          <div className="nav-links">
            <Link to="/auth" className="btn btn-primary">
              Sign In
            </Link>
          </div>
        )
      )}
    </nav>
  );
}

export default Navbar;