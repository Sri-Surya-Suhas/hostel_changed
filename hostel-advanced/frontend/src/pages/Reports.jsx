import { useState, useEffect } from "react";

export default function Reports() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("http://localhost:5000/api/stats/reports", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) throw new Error("Failed to fetch reports");

      const jsonData = await res.json();
      setData(jsonData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loading">Loading advanced reports...</div>;
  if (error) return <div className="error">{error}</div>;

  return (
    <div className="page-container" style={{ padding: '2rem', animation: 'fadeIn 0.5s ease' }}>
      <header className="page-header" style={{ marginBottom: '2rem' }}>
        <h1 style={{ background: 'linear-gradient(90deg, #4facfe 0%, #00f2fe 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          Database Analytics & Reports
        </h1>
        <p style={{ color: '#888' }}>Advanced aggregated metrics and analytical views generated directly from the DBMS.</p>
      </header>

      {/* Top Level Metric */}
      <div style={{ display: 'flex', gap: '20px', marginBottom: '30px' }}>
        <div style={{ 
          background: 'rgba(255, 255, 255, 0.05)', 
          backdropFilter: 'blur(10px)', 
          padding: '20px', 
          borderRadius: '15px', 
          border: '1px solid rgba(255,255,255,0.1)',
          flex: '1'
        }}>
          <h3 style={{ margin: 0, color: '#aaa', fontSize: '0.9rem' }}>Total Fees Collected</h3>
          <p style={{ margin: '10px 0 0 0', fontSize: '2.5rem', fontWeight: 'bold', color: '#4facfe' }}>
            ₹{data?.totalFeesCollected?.toLocaleString() || 0}
          </p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '20px' }}>
        
        {/* Table 1 */}
        <div style={cardStyle}>
          <h3 style={headerStyle}>Available Rooms (Active Filter)</h3>
          <table style={tableStyle}>
            <thead>
              <tr>
                <th style={thStyle}>Room #</th>
                <th style={thStyle}>Floor</th>
                <th style={thStyle}>Capacity</th>
              </tr>
            </thead>
            <tbody>
              {data.availableRoomsList?.map(r => (
                <tr key={r.id} style={trStyle}>
                  <td style={tdStyle}>{r.room_number}</td>
                  <td style={tdStyle}>{r.floor}</td>
                  <td style={tdStyle}>{r.capacity}</td>
                </tr>
              ))}
              {data.availableRoomsList?.length === 0 && <tr><td colSpan="3" style={tdStyle}>No available rooms.</td></tr>}
            </tbody>
          </table>
        </div>

        {/* Table 2 */}
        <div style={cardStyle}>
          <h3 style={headerStyle}>Room Occupancy Stats</h3>
          <table style={tableStyle}>
            <thead>
              <tr>
                <th style={thStyle}>Room #</th>
                <th style={thStyle}>Occupied / Cap</th>
                <th style={thStyle}>Utilization</th>
              </tr>
            </thead>
            <tbody>
              {data.occupancyPerRoom?.map(r => {
                const percent = Math.round((r.occupied / r.capacity) * 100);
                return (
                  <tr key={r.room_number} style={trStyle}>
                    <td style={tdStyle}>{r.room_number}</td>
                    <td style={tdStyle}>{r.occupied} / {r.capacity}</td>
                    <td style={tdStyle}>
                      <div style={{ background: '#333', borderRadius: '5px', height: '8px', width: '100%', overflow: 'hidden' }}>
                         <div style={{ height: '100%', width: `${percent}%`, background: percent >= 100 ? '#ff4b4b' : '#00f2fe' }}></div>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        {/* Table 3 */}
        <div style={cardStyle}>
          <h3 style={headerStyle}>Unpaid Fees Alert</h3>
          <table style={tableStyle}>
            <thead>
              <tr>
                <th style={thStyle}>Student</th>
                <th style={thStyle}>Amount</th>
                <th style={thStyle}>Status</th>
              </tr>
            </thead>
            <tbody>
              {data.unpaidStudents?.map((s, idx) => (
                <tr key={idx} style={trStyle}>
                  <td style={tdStyle}>{s.name}</td>
                  <td style={tdStyle}>₹{s.amount}</td>
                  <td style={tdStyle}>
                    <span style={{ 
                      padding: '3px 8px', borderRadius: '12px', fontSize: '0.8rem',
                      background: s.status === 'overdue' ? 'rgba(255, 75, 75, 0.2)' : 'rgba(255, 165, 0, 0.2)',
                      color: s.status === 'overdue' ? '#ff4b4b' : '#ffa500'
                    }}>
                      {s.status.toUpperCase()}
                    </span>
                  </td>
                </tr>
              ))}
              {data.unpaidStudents?.length === 0 && <tr><td colSpan="3" style={tdStyle}>All students paid!</td></tr>}
            </tbody>
          </table>
        </div>

        {/* Table 4 */}
        <div style={cardStyle}>
          <h3 style={headerStyle}>Complaint Frequency per Student</h3>
          <table style={tableStyle}>
            <thead>
              <tr>
                <th style={thStyle}>Student</th>
                <th style={thStyle}>Total Complaints</th>
              </tr>
            </thead>
            <tbody>
              {data.complaintsPerStudent?.map((s, idx) => (
                <tr key={idx} style={trStyle}>
                  <td style={tdStyle}>{s.name}</td>
                  <td style={tdStyle}>
                    <span style={{ fontWeight: 'bold', color: s.complaint_count > 2 ? '#ff4b4b' : '#aaa' }}>
                       {s.complaint_count}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      </div>
    </div>
  );
}

// Inline Styles for Dashboard Aesthetics
const cardStyle = {
  background: 'rgba(30, 30, 40, 0.6)',
  backdropFilter: 'blur(10px)',
  border: '1px solid rgba(255,255,255,0.05)',
  borderRadius: '12px',
  padding: '20px',
  overflowX: 'auto',
  boxShadow: '0 8px 32px rgba(0,0,0,0.2)'
};

const headerStyle = {
  marginTop: 0,
  marginBottom: '15px',
  color: '#eee',
  fontSize: '1.2rem',
  borderBottom: '1px solid rgba(255,255,255,0.1)',
  paddingBottom: '10px'
};

const tableStyle = {
  width: '100%',
  borderCollapse: 'collapse',
  textAlign: 'left'
};

const thStyle = {
  padding: '10px',
  color: '#888',
  fontSize: '0.85rem',
  textTransform: 'uppercase',
  letterSpacing: '1px'
};

const tdStyle = {
  padding: '12px 10px',
  borderBottom: '1px solid rgba(255,255,255,0.05)',
  color: '#ccc',
  fontSize: '0.95rem'
};

const trStyle = {
  transition: 'background 0.2s ease'
};
