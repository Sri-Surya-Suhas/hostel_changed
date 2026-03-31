import { useState, useEffect } from "react";
import Layout from "../components/Layout";
import StatCard from "../components/StatCard";
import API from "../api";

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [announcements, setAnnouncements] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const token = localStorage.getItem("token");

  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, annRes, compRes] = await Promise.all([
          API.get("/stats", { headers }),
          API.get("/announcements", { headers }),
          API.get("/complaints", { headers }),
        ]);
        setStats(statsRes.data);
        setAnnouncements(annRes.data.slice(0, 3));
        setComplaints(compRes.data.slice(0, 5));
      } catch (err) {
        console.error("Dashboard fetch error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <Layout>
        <div className="loading-page">
          <div className="spinner" />
        </div>
      </Layout>
    );
  }

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good Morning";
    if (hour < 17) return "Good Afternoon";
    return "Good Evening";
  };

  return (
    <Layout>
      <div className="page-header">
        <div>
          <h1>
            {greeting()}, {user.name?.split(" ")[0]} 👋
          </h1>
          <p style={{ marginTop: "0.25rem" }}>
            Here's what's happening in your hostel today.
          </p>
        </div>
      </div>

      {/* Stats Grid */}
      {stats && (
        <div className="stats-grid">
          {user.role !== "student" && (
            <StatCard
              icon="👥"
              label="Total Students"
              value={stats.totalStudents}
              gradient="primary"
            />
          )}
          <StatCard
            icon="🏠"
            label="Total Rooms"
            value={stats.totalRooms}
            gradient="success"
          />
          <StatCard
            icon="📊"
            label="Occupancy Rate"
            value={`${stats.occupancyRate}%`}
            gradient="info"
          />
          <StatCard
            icon="📋"
            label="Pending Complaints"
            value={stats.pendingComplaints}
            gradient={stats.pendingComplaints > 0 ? "warning" : "success"}
          />
          {user.role !== "student" && (
            <StatCard
              icon="💰"
              label="Pending Fees"
              value={`₹${stats.pendingFees?.toLocaleString()}`}
              gradient="danger"
            />
          )}
          {user.role !== "student" && (
            <StatCard
              icon="✅"
              label="Collected Fees"
              value={`₹${stats.collectedFees?.toLocaleString()}`}
              gradient="accent"
            />
          )}
        </div>
      )}

      {/* Two Column Layout */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "1.25rem",
        }}
      >
        {/* Recent Complaints */}
        <div className="glass-card">
          <div className="flex items-center justify-between mb-2">
            <h3>📋 Recent Complaints</h3>
          </div>
          {complaints.length === 0 ? (
            <div className="empty-state">
              <p>No complaints found</p>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              {complaints.map((c) => (
                <div
                  key={c.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "0.75rem",
                    background: "var(--bg-glass)",
                    borderRadius: "var(--radius-md)",
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600, fontSize: "0.9rem" }}>
                      {c.title}
                    </div>
                    <div
                      style={{
                        fontSize: "0.8rem",
                        color: "var(--text-muted)",
                        marginTop: "0.2rem",
                      }}
                    >
                      {c.student_name} •{" "}
                      {new Date(c.created_at).toLocaleDateString()}
                    </div>
                  </div>
                  <span className={`badge badge-${c.status}`}>{c.status.replace("_", " ")}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Announcements */}
        <div className="glass-card">
          <div className="flex items-center justify-between mb-2">
            <h3>📢 Recent Announcements</h3>
          </div>
          {announcements.length === 0 ? (
            <div className="empty-state">
              <p>No announcements yet</p>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              {announcements.map((a) => (
                <div
                  key={a.id}
                  style={{
                    padding: "0.75rem",
                    background: "var(--bg-glass)",
                    borderRadius: "var(--radius-md)",
                    borderLeft: `3px solid ${
                      a.priority === "high"
                        ? "var(--color-danger)"
                        : a.priority === "medium"
                        ? "var(--color-warning)"
                        : "var(--color-success)"
                    }`,
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                    }}
                  >
                    <div style={{ fontWeight: 600, fontSize: "0.9rem" }}>
                      {a.title}
                    </div>
                    <span className={`badge badge-${a.priority}`}>
                      {a.priority}
                    </span>
                  </div>
                  <p
                    style={{
                      fontSize: "0.85rem",
                      marginTop: "0.4rem",
                      color: "var(--text-secondary)",
                      lineHeight: 1.5,
                    }}
                  >
                    {a.content.length > 100
                      ? a.content.slice(0, 100) + "..."
                      : a.content}
                  </p>
                  <div
                    style={{
                      fontSize: "0.75rem",
                      color: "var(--text-muted)",
                      marginTop: "0.5rem",
                    }}
                  >
                    By {a.posted_by_name} •{" "}
                    {new Date(a.created_at).toLocaleDateString()}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}