import { NavLink, useNavigate, useLocation } from "react-router-dom";

export default function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const logout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    navigate("/");
  };

  const initials = (user.name || "U")
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const navItems = [
    { label: "Dashboard", icon: "📊", path: "/dashboard", roles: ["admin", "warden", "student"] },
    { label: "Rooms", icon: "🏠", path: "/rooms", roles: ["admin", "warden", "student"] },
    { label: "Complaints", icon: "📋", path: "/complaints", roles: ["admin", "warden", "student"] },
    { label: "Fees", icon: "💰", path: "/fees", roles: ["admin", "student"] },
    { label: "Announcements", icon: "📢", path: "/announcements", roles: ["admin", "warden", "student"] },
  ];

  const adminItems = [
    { label: "Students", icon: "👥", path: "/students", roles: ["admin", "warden"] },
    { label: "DB Reports", icon: "📈", path: "/reports", roles: ["admin", "warden"] },
  ];

  const filteredNav = navItems.filter((item) => item.roles.includes(user.role));
  const filteredAdmin = adminItems.filter((item) => item.roles.includes(user.role));

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon">🏨</div>
        <div className="sidebar-logo-text">
          HostelMS
          <span>Management System</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        <div className="sidebar-section-label">Main Menu</div>
        {filteredNav.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => `sidebar-link ${isActive ? "active" : ""}`}
          >
            <span className="sidebar-link-icon">{item.icon}</span>
            <span>{item.label}</span>
          </NavLink>
        ))}

        {filteredAdmin.length > 0 && (
          <>
            <div className="sidebar-section-label">Administration</div>
            {filteredAdmin.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) => `sidebar-link ${isActive ? "active" : ""}`}
              >
                <span className="sidebar-link-icon">{item.icon}</span>
                <span>{item.label}</span>
              </NavLink>
            ))}
          </>
        )}

        <div className="sidebar-section-label">Account</div>
        <NavLink
          to="/profile"
          className={({ isActive }) => `sidebar-link ${isActive ? "active" : ""}`}
        >
          <span className="sidebar-link-icon">👤</span>
          <span>Profile</span>
        </NavLink>
      </nav>

      <div className="sidebar-user">
        <div className="sidebar-user-avatar">{initials}</div>
        <div className="sidebar-user-info">
          <div className="sidebar-user-name">{user.name}</div>
          <div className="sidebar-user-role">{user.role}</div>
        </div>
        <button className="sidebar-logout" onClick={logout} title="Logout">
          🚪
        </button>
      </div>
    </aside>
  );
}
