import React, { useState, useEffect } from "react";
import { Navigate } from "react-router-dom";
import { useUser } from "../context/UserContext";
import api, { adminApi } from "../services/api";
import { 
  Users, 
  Settings, 
  CheckCircle, 
  AlertTriangle,
  Activity,
  Loader2,
  Download,
  Trash2,
  PieChart
} from "lucide-react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend
);

function AdminDashboard() {
  const { user, loading } = useUser();
  const [analytics, setAnalytics] = useState({
    totalFaculty: 0,
    completed: 0,
    pending: 0,
    mostActiveDepartment: "N/A"
  });
  
  const [role, setRole] = useState("");
  const [dataLoading, setDataLoading] = useState(false);
  const [faculties, setFaculties] = useState([]);
  const [logs, setLogs] = useState([]);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [showAddModal, setShowAddModal] = useState(false);
  const [newFacultyData, setNewFacultyData] = useState({ name: "", department: "", designation: "", email: "", password: "password123", role: "FACULTY" });

  const fetchFaculties = async () => {
    try {
      const res = await api.get("/faculty/all");
      setFaculties(res.data || []);
    } catch (err) {
      console.error("Error fetching faculty", err);
    }
  };

  useEffect(() => {
    const storedRole = localStorage.getItem("role");
    setRole(storedRole?.toLowerCase() || "");
  }, []);

  useEffect(() => {
    if (!role) return;
    setDataLoading(true);

    api.get("/faculty/all")
      .then(res => {
        setFaculties(res.data || []);
      })
      .catch(err => console.error(err))
      .finally(() => setDataLoading(false));

    adminApi.getAnalytics()
      .then(res => {
        if (res.data) setAnalytics(res.data);
      })
      .catch(err => console.error(err));
  }, []); // Step 5: Fix useEffect dependency warning

  useEffect(() => {
    api.get("/admin/logs")
      .then(res => setLogs(res.data || []))
      .catch(err => console.error(err));
  }, []);

  const clearLogs = async () => {
    if (window.confirm("Are you sure you want to clear all system logs?")) {
      try {
        await adminApi.clearLogs();
        setLogs([]);
        alert("System logs cleared! ✅");
      } catch (error) {
        alert("Failed to clear logs.");
      }
    }
  };

  const deleteFaculty = async (id) => {
    if (window.confirm("Permanently remove this faculty member?")) {
      try {
        await api.delete(`/faculty/delete/${id}`);
        setFaculties(prev => prev.filter(f => f.id !== id));
        alert("Faculty removed successfully! ✅");
      } catch (error) {
        alert("Failed to remove faculty.");
      }
    }
  };

  const addFaculty = async () => {
    try {
      await api.post("/faculty/add", newFacultyData);
      setShowAddModal(false);
      setNewFacultyData({ name: "", department: "", designation: "", email: "", password: "password123", role: "FACULTY" });
      fetchFaculties();
      alert("Faculty added successfully! ✅");
    } catch (err) {
      console.error(err);
      alert("Failed to add faculty.");
    }
  };

  const barData = {
    labels: ['Completed', 'Pending'],
    datasets: [{
      label: 'Profile Status',
      data: [analytics?.completed || 0, analytics?.pending || 0],
      backgroundColor: ['#10b981', '#ef4444'],
      borderRadius: 8,
    }],
  };

  if (loading || dataLoading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "80vh", flexDirection: "column", gap: "20px" }}>
        <Loader2 className="animate-spin" size={40} color="#3b82f6" />
        <p style={{ color: "#64748b", fontWeight: "600" }}>Loading administrative console...</p>
      </div>
    );
  }

  if (!user && !loading) return <Navigate to="/login" replace />;
  if (role !== 'admin' && role !== "") return <Navigate to="/dashboard" replace />;

  return (
    <div style={{ paddingBottom: "40px" }}>
      <div style={{ marginBottom: "35px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <h1 style={{ color: "#1e293b", margin: 0, fontSize: "28px", fontWeight: "800" }}>System Control Panel</h1>
          <p style={{ color: "#64748b", marginTop: "8px", fontSize: "16px" }}>Real-time system health and faculty metrics</p>
        </div>
        <div style={{ display: "flex", gap: "8px", background: "#f1f5f9", padding: "6px", borderRadius: "14px" }}>
          {["dashboard", "faculty", "logs"].map(tab => (
            <button 
              key={tab}
              onClick={() => setActiveTab(tab)} 
              style={{
                padding: "10px 20px",
                cursor: "pointer",
                background: activeTab === tab ? "white" : "transparent",
                color: activeTab === tab ? "#1e293b" : "#64748b",
                border: "none",
                borderRadius: "10px",
                fontWeight: "700",
                fontSize: "14px",
                boxShadow: activeTab === tab ? "0 4px 6px -1px rgba(0,0,0,0.05)" : "none",
                transition: "all 0.2s"
              }}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {activeTab === "dashboard" && (
        <div style={{ animation: "fadeIn 0.3s ease" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "24px", marginBottom: "35px" }}>
             {[
               { label: 'TOTAL FACULTY', val: analytics?.totalFaculty, icon: <Users size={20} />, color: '#3b82f6', bg: '#eff6ff' },
               { label: 'COMPLETED', val: analytics?.completed, icon: <CheckCircle size={20} />, color: '#10b981', bg: '#ecfdf5' },
               { label: 'PENDING', val: analytics?.pending, icon: <AlertTriangle size={20} />, color: '#ef4444', bg: '#fff1f2' },
               { label: 'ACTIVE DEPT', val: analytics?.mostActiveDepartment, icon: <Activity size={20} />, color: '#8b5cf6', bg: '#f5f3ff' }
             ].map((stat, i) => (
                <div key={i} style={{ background: "white", padding: "24px", borderRadius: "20px", boxShadow: "0 4px 6px -1px rgba(0,0,0,0.05)", border: "1px solid #f1f5f9" }}>
                   <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "15px" }}>
                     <span style={{ color: "#64748b", fontSize: "12px", fontWeight: "700", letterSpacing: "0.05em" }}>{stat.label}</span>
                     <div style={{ padding: "8px", background: stat.bg, borderRadius: "10px" }}>{React.cloneElement(stat.icon, { color: stat.color })}</div>
                   </div>
                   <div style={{ fontSize: "32px", fontWeight: "800", color: "#1e293b" }}>{stat.val || 0}</div>
                </div>
             ))}
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: "30px" }}>
            <div style={{ background: "white", padding: "30px", borderRadius: "24px", boxShadow: "0 4px 12px rgba(0,0,0,0.05)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "30px" }}>
                <PieChart size={20} color="#64748b" />
                <h3 style={{ margin: 0, color: "#1e293b", fontSize: "18px", fontWeight: "700" }}>Profile Completion Stats</h3>
              </div>
              <div style={{ height: "300px" }}>
                <Bar 
                  data={barData} 
                  options={{ 
                    maintainAspectRatio: false,
                    plugins: { legend: { display: false } },
                    scales: { y: { beginAtZero: true, grid: { color: "#f8fafc" } }, x: { grid: { display: false } } }
                  }} 
                />
              </div>
            </div>

            <div style={{ background: "linear-gradient(135deg, #1e293b 0%, #334155 100%)", padding: "35px", borderRadius: "24px", color: "white", boxShadow: "0 10px 25px -5px rgba(0,0,0,0.2)" }}>
              <div style={{ marginBottom: "30px" }}>
                <h3 style={{ margin: "0 0 10px 0", fontSize: "20px", fontWeight: "700" }}>NAAC Compliance Hub</h3>
                <p style={{ margin: 0, fontSize: "14px", opacity: 0.8, lineHeight: "1.6" }}>Generate encrypted audit reports for official NAAC submission. All faculty metrics are compiled in real-time.</p>
              </div>
              
              <div style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
                <a href="http://localhost:8080/api/reports/download/pdf" download style={{ width: "100%", padding: "14px", background: "#3b82f6", border: "none", borderRadius: "12px", color: "white", fontWeight: "700", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "10px", textDecoration: "none" }}>
                  <Download size={18} /> Download PDF Audit
                </a>
                <a href="http://localhost:8080/api/reports/download/excel" download style={{ width: "100%", padding: "14px", background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.2)", borderRadius: "12px", color: "white", fontWeight: "600", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "10px", textDecoration: "none" }}>
                  <Download size={18} /> Export Excel Dataset
                </a>
              </div>
              
              <div style={{ marginTop: "30px", padding: "20px", background: "rgba(255,255,255,0.05)", borderRadius: "16px", border: "1px solid rgba(255,255,255,0.1)" }}>
                <div style={{ fontSize: "12px", fontWeight: "700", opacity: 0.6, marginBottom: "10px", textTransform: "uppercase" }}>Quick Reports</div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                    <button style={reportBtnStyle}>Faculty Excel</button>
                    <button style={reportBtnStyle}>Activity PDF</button>
                    <button style={reportBtnStyle}>Assignment CSV</button>
                    <button style={reportBtnStyle}>System Audit</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === "faculty" && (
        <div style={{ background: "white", padding: "30px", borderRadius: "24px", boxShadow: "0 4px 12px rgba(0,0,0,0.05)", animation: "fadeIn 0.3s ease" }}>
           <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "30px" }}>
            <h3 style={{ margin: 0, color: "#1e293b", fontSize: "18px", fontWeight: "700" }}>Faculty Registry</h3>
            <button 
              onClick={() => setShowAddModal(true)}
              style={{ padding: "10px 20px", background: "#3b82f6", color: "white", border: "none", borderRadius: "10px", cursor: "pointer", fontWeight: "700", fontSize: "14px" }}
            >
              + Register Faculty
            </button>
          </div>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ textAlign: "left", borderBottom: "1px solid #f1f5f9" }}>
                  <th style={{ padding: "12px 15px", color: "#64748b", fontWeight: "600", fontSize: "13px" }}>MEMBER</th>
                  <th style={{ padding: "12px 15px", color: "#64748b", fontWeight: "600", fontSize: "13px" }}>DEPARTMENT</th>
                  <th style={{ padding: "12px 15px", color: "#64748b", fontWeight: "600", fontSize: "13px" }}>DESIGNATION</th>
                  <th style={{ padding: "12px 15px", color: "#64748b", fontWeight: "600", fontSize: "13px" }}>EMAIL</th>
                  <th style={{ padding: "12px 15px", color: "#64748b", fontWeight: "600", fontSize: "13px" }}>LEVEL</th>
                  <th style={{ padding: "12px 15px", color: "#64748b", fontWeight: "600", fontSize: "13px", textAlign: "right" }}>ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {faculties && faculties.length > 0 ? faculties.map(f => (
                  <tr key={f?.id} style={{ borderBottom: "1px solid #f8fafc" }}>
                    <td style={{ padding: "15px" }}>
                      <div style={{ fontWeight: "700", color: "#1e293b" }}>{f?.name}</div>
                    </td>
                    <td style={{ padding: "15px" }}>
                      <span style={{ padding: "4px 10px", background: "#f1f5f9", color: "#475569", borderRadius: "8px", fontSize: "12px", fontWeight: "700" }}>{f?.department}</span>
                    </td>
                    <td style={{ padding: "15px" }}>{f?.designation}</td>
                    <td style={{ padding: "15px" }}>{f?.email}</td>
                    <td style={{ padding: "15px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <div style={{ width: "60px", height: "4px", background: "#f1f5f9", borderRadius: "2px" }}>
                           <div style={{ width: `${f?.profileCompletion || 0}%`, height: "100%", background: "#3b82f6", borderRadius: "2px" }} />
                        </div>
                        <span style={{ fontSize: "12px", fontWeight: "600", color: "#64748b" }}>{f?.profileCompletion || 0}%</span>
                      </div>
                    </td>
                    <td style={{ padding: "15px", textAlign: "right" }}>
                      <div style={{ display: "flex", gap: "8px", justifyContent: "flex-end" }}>
                        <button style={{ padding: "8px", color: "#64748b", background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "8px", cursor: "pointer" }}><Settings size={16} /></button>
                        <button onClick={() => deleteFaculty(f.id)} style={{ padding: "8px", color: "#ef4444", background: "#fff1f2", border: "1px solid #fee2e2", borderRadius: "8px", cursor: "pointer" }}><Trash2 size={16} /></button>
                      </div>
                    </td>
                  </tr>
                )) : (
                  <tr><td colSpan="4" style={{ textAlign: "center", padding: "40px", color: "#94a3b8" }}>No records found.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === "logs" && (
        <div style={{ background: "white", padding: "30px", borderRadius: "24px", boxShadow: "0 4px 12px rgba(0,0,0,0.05)", animation: "fadeIn 0.3s ease" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "30px" }}>
            <h3 style={{ margin: 0, color: "#1e293b", fontSize: "18px", fontWeight: "700" }}>System Audit Logs</h3>
            <button onClick={clearLogs} style={{ padding: "10px 20px", background: "#fee2e2", color: "#ef4444", border: "1px solid #fecaca", borderRadius: "10px", cursor: "pointer", fontWeight: "700", fontSize: "13px" }}>Purge All Logs</button>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "12px", maxHeight: "600px", overflowY: "auto", paddingRight: "10px" }}>
            {logs && logs.length > 0 ? [...logs].reverse().map(log => (
              <div key={log?.id} style={{ padding: "16px", background: "#f8fafc", borderRadius: "16px", border: "1px solid #e2e8f0" }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                     <div style={{ width: "8px", height: "8px", borderRadius: "50%", background: log?.action?.includes('DELETE') ? '#ef4444' : '#3b82f6' }} />
                     <span style={{ fontWeight: "700", color: "#1e293b", fontSize: "14px" }}>{log?.action}</span>
                  </div>
                  <span style={{ fontSize: "12px", color: "#94a3b8", fontWeight: "500" }}>{log?.timestamp ? new Date(log.timestamp).toLocaleString() : "N/A"}</span>
                </div>
                <div style={{ color: "#475569", fontSize: "14px", lineHeight: "1.5" }}>{log?.details}</div>
                <div style={{ fontSize: "11px", color: "#94a3b8", marginTop: "10px", textTransform: "uppercase", letterSpacing: "0.02em" }}>Initiated By: <span style={{ color: "#64748b" }}>{log?.userEmail}</span></div>
              </div>
            )) : <div style={{ textAlign: "center", padding: "100px 0" }}><p style={{ color: "#94a3b8" }}>No system activity recorded.</p></div>}
          </div>
        </div>
      )}

      {showAddModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", justifyContent: "center", alignItems: "center", zIndex: 1000 }}>
          <div style={{ background: "white", padding: "30px", borderRadius: "20px", width: "400px" }}>
            <h3>Add New Faculty</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              <input placeholder="Name" value={newFacultyData.name} onChange={e => setNewFacultyData({...newFacultyData, name: e.target.value})} style={{ padding: "10px", borderRadius: "8px", border: "1px solid #ddd" }} />
              <input placeholder="Email" value={newFacultyData.email} onChange={e => setNewFacultyData({...newFacultyData, email: e.target.value})} style={{ padding: "10px", borderRadius: "8px", border: "1px solid #ddd" }} />
              <input placeholder="Department" value={newFacultyData.department} onChange={e => setNewFacultyData({...newFacultyData, department: e.target.value})} style={{ padding: "10px", borderRadius: "8px", border: "1px solid #ddd" }} />
              <input placeholder="Designation" value={newFacultyData.designation} onChange={e => setNewFacultyData({...newFacultyData, designation: e.target.value})} style={{ padding: "10px", borderRadius: "8px", border: "1px solid #ddd" }} />
              <input placeholder="Password" type="password" value={newFacultyData.password} onChange={e => setNewFacultyData({...newFacultyData, password: e.target.value})} style={{ padding: "10px", borderRadius: "8px", border: "1px solid #ddd" }} />
              <select value={newFacultyData.role} onChange={e => setNewFacultyData({...newFacultyData, role: e.target.value})} style={{ padding: "10px", borderRadius: "8px", border: "1px solid #ddd" }}>
                <option value="FACULTY">FACULTY</option>
                <option value="HOD">HOD</option>
                <option value="ADMIN">ADMIN</option>
              </select>
              <div style={{ display: "flex", gap: "10px", marginTop: "10px" }}>
                <button onClick={addFaculty} style={{ flex: 1, padding: "10px", background: "#10b981", color: "white", border: "none", borderRadius: "8px", cursor: "pointer" }}>Add</button>
                <button onClick={() => setShowAddModal(false)} style={{ flex: 1, padding: "10px", background: "#ef4444", color: "white", border: "none", borderRadius: "8px", cursor: "pointer" }}>Cancel</button>
              </div>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>
    </div>
  );
}

const reportBtnStyle = {
    padding: "8px",
    background: "rgba(255,255,255,0.05)",
    border: "1px solid rgba(255,255,255,0.1)",
    borderRadius: "8px",
    color: "white",
    fontSize: "11px",
    fontWeight: "600",
    cursor: "pointer",
    textAlign: "center"
};

export default AdminDashboard;
