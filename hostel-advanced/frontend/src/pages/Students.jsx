import { useState, useEffect } from "react";
import Layout from "../components/Layout";
import API from "../api";

export default function Students() {
  const [students, setStudents] = useState([]);
  const [allocations, setAllocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const token = localStorage.getItem("token");
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [studentsRes, allocationsRes] = await Promise.all([
          API.get("/stats/students", { headers }),
          API.get("/allocations", { headers }),
        ]);
        setStudents(studentsRes.data);
        setAllocations(allocationsRes.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const getStudentRoom = (studentId) => {
    const alloc = allocations.find(
      (a) => a.student_id === studentId && a.status === "active"
    );
    return alloc ? alloc.room_number : "Not allocated";
  };

  const filteredStudents = students.filter(
    (s) =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.email.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return (
      <Layout>
        <div className="loading-page"><div className="spinner" /></div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="page-header">
        <h1>👥 Students</h1>
        <span style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>
          Total: {students.length}
        </span>
      </div>

      <div style={{ marginBottom: "1.5rem" }}>
        <input
          className="form-input"
          placeholder="🔍 Search students by name or email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ maxWidth: "400px" }}
        />
      </div>

      {filteredStudents.length === 0 ? (
        <div className="glass-card empty-state">
          <div className="empty-state-icon">👥</div>
          <h3>No students found</h3>
          <p>Try adjusting your search query.</p>
        </div>
      ) : (
        <div className="glass-card">
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Room</th>
                  <th>Joined</th>
                </tr>
              </thead>
              <tbody>
                {filteredStudents.map((s) => (
                  <tr key={s.id}>
                    <td>
                      <div className="flex items-center gap-1">
                        <div
                          style={{
                            width: 32,
                            height: 32,
                            borderRadius: "50%",
                            background: "var(--gradient-primary)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: "0.75rem",
                            fontWeight: 700,
                            color: "white",
                            flexShrink: 0,
                          }}
                        >
                          {s.name
                            .split(" ")
                            .map((w) => w[0])
                            .join("")
                            .toUpperCase()
                            .slice(0, 2)}
                        </div>
                        <span style={{ fontWeight: 500 }}>{s.name}</span>
                      </div>
                    </td>
                    <td style={{ color: "var(--text-secondary)" }}>{s.email}</td>
                    <td>{s.phone || "—"}</td>
                    <td>
                      <span
                        className={`badge ${
                          getStudentRoom(s.id) === "Not allocated"
                            ? "badge-pending"
                            : "badge-active"
                        }`}
                      >
                        {getStudentRoom(s.id)}
                      </span>
                    </td>
                    <td style={{ color: "var(--text-muted)" }}>
                      {new Date(s.created_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </Layout>
  );
}
