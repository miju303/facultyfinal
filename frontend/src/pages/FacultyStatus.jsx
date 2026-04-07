import React, { useEffect, useState, useCallback } from "react";
import { Navigate } from "react-router-dom";
import { useUser } from "../context/UserContext";
import { hodApi, adminApi } from "../services/api";
import { 
  Users, 
  Search, 
  Mail, 
  Filter,
  CheckCircle,
  XCircle,
  AlertCircle,
  Eye,
  Loader2
} from "lucide-react";

function FacultyStatus() {
  const { user, loading } = useUser();
  const [faculties, setFaculties] = useState([]);
  const [dataLoading, setDataLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [deptFilter, setDeptFilter] = useState("ALL");
  const [selectedProfileId, setSelectedProfileId] = useState(null);
  
  const role = user?.role?.toLowerCase();
  const userDept = user?.department || "N/A";

  const fetchFaculties = useCallback(async () => {
    try {
      setDataLoading(true);
      let response;
      if (role === "hod") {
        // Now uses JWT to infer department on backend
        response = await hodApi.getFaculties();
      } else if (role === 'admin') {
        response = await adminApi.getFaculties();
      } else {
        setDataLoading(false);
        return;
      }
      setFaculties(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error("Error fetching faculty status:", error);
      setFaculties([]);
    } finally {
      setDataLoading(false);
    }
  }, [role]);

  useEffect(() => {
    if (!loading && user) {
      fetchFaculties();
    } else if (!loading && !user) {
      setDataLoading(false);
    }
  }, [loading, user, fetchFaculties]);

  if (loading || dataLoading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "80vh", flexDirection: "column", gap: "20px" }}>
        <Loader2 className="animate-spin" size={40} color="#3b82f6" />
        <p style={{ color: "#64748b", fontWeight: "600" }}>Analyzing faculty data...</p>
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;

  const sendReminder = async (id) => {
    try {
      await hodApi.sendReminder(id, "Urgent: Your faculty profile is currently incomplete. Please update your details including publications and projects.");
      alert("Email reminder dispatched! ✅");
    } catch (error) {
      alert("Failed to send reminder.");
    }
  };

  const filtered = faculties.filter(f => {
    const name = (f.name || "").toLowerCase();
    const email = (f.email || "").toLowerCase();
    const matchesSearch = name.includes(searchTerm.toLowerCase()) || email.includes(searchTerm.toLowerCase());
    const matchesDept = deptFilter === "ALL" || f.department === deptFilter;
    return matchesSearch && matchesDept;
  });

  const getStatus = (pct) => {
    if (pct >= 100) return { label: "Complete", color: "#10b981", bg: "#ecfdf5", icon: <CheckCircle size={14} /> };
    if (pct >= 50) return { label: "Pending Fix", color: "#f59e0b", bg: "#fffbeb", icon: <AlertCircle size={14} /> };
    return { label: "Incomplete", color: "#ef4444", bg: "#fff1f2", icon: <XCircle size={14} /> };
  };

  return (
    <div style={{ paddingBottom: "40px" }}>
      <div style={{ marginBottom: "35px" }}>
        <h1 style={{ color: "#1e293b", margin: 0, fontSize: "28px", fontWeight: "800" }}>Faculty Status Monitor</h1>
        <p style={{ color: "#64748b", marginTop: "8px", fontSize: "16px" }}>
          {role === "hod" ? `Overseeing ${userDept} Department` : "Global Faculty Oversight"}
        </p>
      </div>

      <div style={{ background: "white", borderRadius: "24px", boxShadow: "0 4px 6px -1px rgba(0,0,0,0.05)", border: "1px solid #f1f5f9", overflow: "hidden" }}>
        <div style={{ padding: "20px 25px", borderBottom: "1px solid #f1f5f9", display: "flex", gap: "20px", flexWrap: "wrap", background: "#f8fafc" }}>
          <div style={{ position: "relative", flex: 1, minWidth: "250px" }}>
            <Search style={{ position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)", color: "#94a3b8" }} size={18} />
            <input
              placeholder="Search by name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                width: "100%",
                padding: "12px 15px 12px 42px",
                borderRadius: "12px",
                border: "1px solid #e2e8f0",
                fontSize: "14px",
                outline: "none",
                background: "white"
              }}
            />
          </div>
          
          {role === "admin" && (
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <Filter size={18} color="#64748b" />
              <select
                value={deptFilter}
                onChange={(e) => setDeptFilter(e.target.value)}
                style={{
                  padding: "12px",
                  borderRadius: "12px",
                  border: "1px solid #e2e8f0",
                  fontSize: "14px",
                  outline: "none",
                  cursor: "pointer",
                  background: "white"
                }}
              >
                <option value="ALL">All Departments</option>
                <option value="CSE">CSE</option>
                <option value="ECE">ECE</option>
                <option value="MECH">MECH</option>
                <option value="AIML">AIML</option>
              </select>
            </div>
          )}
        </div>

        <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
                <tr style={{ textAlign: "left" }}>
                <th style={{ padding: "15px 25px", color: "#64748b", fontSize: "12px", fontWeight: "700", textTransform: "uppercase" }}>Member</th>
                <th style={{ padding: "15px 25px", color: "#64748b", fontSize: "12px", fontWeight: "700", textTransform: "uppercase" }}>Affiliation</th>
                <th style={{ padding: "15px 25px", color: "#64748b", fontSize: "12px", fontWeight: "700", textTransform: "uppercase" }}>Completion</th>
                <th style={{ padding: "15px 25px", color: "#64748b", fontSize: "12px", fontWeight: "700", textTransform: "uppercase", textAlign: "right" }}>Actions</th>
                </tr>
            </thead>
            <tbody>
                {filtered.map((f) => {
                const s = getStatus(f.profileCompletion || 0);
                return (
                    <tr key={f.id} style={{ borderBottom: "1px solid #f8fafc" }}>
                    <td style={{ padding: "20px 25px" }}>
                        <div style={{ fontWeight: "700", color: "#1e293b" }}>{f.name}</div>
                        <div style={{ fontSize: "12px", color: "#64748b" }}>{f.email}</div>
                    </td>
                    <td style={{ padding: "20px 25px" }}>
                        <div style={{ color: "#475569", fontWeight: "600", fontSize: "14px" }}>{f.department || "N/A"}</div>
                        <div style={{ fontSize: "11px", color: "#94a3b8" }}>{f.designation || "Faculty"}</div>
                    </td>
                    <td style={{ padding: "20px 25px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "10px", minWidth: "150px" }}>
                        <div style={{ flex: 1, background: "#f1f5f9", height: "6px", borderRadius: "3px", overflow: "hidden" }}>
                            <div style={{ width: `${f.profileCompletion || 0}%`, height: "100%", background: s.color }} />
                        </div>
                        <span style={{ fontSize: "12px", fontWeight: "800", color: "#475569" }}>{f.profileCompletion || 0}%</span>
                        </div>
                        <span style={{ 
                        padding: "2px 8px", 
                        borderRadius: "6px", 
                        fontSize: "10px", 
                        fontWeight: "bold",
                        background: s.bg,
                        color: s.color,
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "4px",
                        marginTop: "8px"
                        }}>
                        {s.icon} {s.label}
                        </span>
                    </td>
                    <td style={{ padding: "20px 25px", textAlign: "right" }}>
                        <div style={{ display: "flex", gap: "8px", justifyContent: "flex-end" }}>
                        <button 
                            onClick={() => setSelectedProfileId(f.id)}
                            style={{ padding: "10px", color: "#3b82f6", background: "#eff6ff", border: "none", borderRadius: "10px", cursor: "pointer" }} 
                            title="View Quick Profile">
                            <Eye size={18} />
                        </button>
                        <button 
                            onClick={() => sendReminder(f.id)}
                            style={{ padding: "10px", color: "#f59e0b", background: "#fffbeb", border: "none", borderRadius: "10px", cursor: "pointer" }} 
                            title="Email Warning"
                        >
                            <Mail size={18} />
                        </button>
                        </div>
                    </td>
                    </tr>
                );
                })}
            </tbody>
            </table>
        </div>
        
        {filtered.length === 0 && (
          <div style={{ padding: "80px 40px", textAlign: "center" }}>
            <Users size={48} style={{ margin: "0 auto 20px", opacity: 0.2, color: "#64748b" }} />
            <h3 style={{ color: "#1e293b", margin: 0 }}>No records matched</h3>
            <p style={{ color: "#94a3b8", marginTop: "10px" }}>Adjust your search or filter to find specific faculty members.</p>
          </div>
        )}
      </div>

      {selectedProfileId && (
          <ProfileModal 
            faculty={faculties.find(f => f.id === selectedProfileId)} 
            onClose={() => setSelectedProfileId(null)} 
          />
      )}
    </div>
  );
}

function ProfileModal({ faculty, onClose }) {
  if (!faculty) return null;
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(15, 23, 42, 0.4)", backdropFilter: "blur(4px)", display: "flex", justifyContent: "center", alignItems: "center", zIndex: 2000 }}>
      <div style={{ background: "white", padding: "40px", borderRadius: "28px", width: "100%", maxWidth: "600px", boxShadow: "0 25px 50px -12px rgba(0,0,0,0.25)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "30px" }}>
          <div style={{ display: "flex", gap: "25px", alignItems: "center" }}>
            <div style={{ position: "relative" }}>
                 <img 
                    src={faculty.profilePhotoPath ? `http://localhost:8080${faculty.profilePhotoPath}` : "https://via.placeholder.com/150"} 
                    alt="Profile" 
                    style={{ width: "100px", height: "100px", borderRadius: "50%", objectFit: "cover", border: "4px solid #f1f5f9" }} 
                />
                <div style={{ position: "absolute", bottom: 0, right: 0, width: "24px", height: "24px", background: (faculty.profileCompletion || 0) >= 80 ? "#10b981" : "#f59e0b", borderRadius: "50%", border: "3px solid white" }} />
            </div>
            <div>
                <h2 style={{ margin: 0, color: "#1e293b", fontSize: "24px", fontWeight: "800" }}>{faculty.name}</h2>
                <p style={{ margin: "4px 0 0 0", color: "#64748b", fontWeight: "600" }}>{faculty.designation || "Faculty Member"}</p>
                <div style={{ display: "flex", gap: "15px", marginTop: "15px" }}>
                    <div style={{ textAlign: "center" }}>
                        <div style={{ fontSize: "18px", fontWeight: "800", color: "#1e293b" }}>{faculty.researchScore || 0}</div>
                        <div style={{ fontSize: "10px", color: "#94a3b8", fontWeight: "700", textTransform: "uppercase" }}>Research</div>
                    </div>
                     <div style={{ textAlign: "center" }}>
                        <div style={{ fontSize: "18px", fontWeight: "800", color: "#1e293b" }}>{faculty.profileCompletion || 0}%</div>
                        <div style={{ fontSize: "10px", color: "#94a3b8", fontWeight: "700", textTransform: "uppercase" }}>Completion</div>
                    </div>
                </div>
            </div>
          </div>
          <button onClick={onClose} style={{ background: "#f1f5f9", border: "none", borderRadius: "50%", width: "32px", height: "32px", cursor: "pointer", color: "#64748b" }}>✕</button>
        </div>
        
        <div style={{ background: "#f8fafc", padding: "25px", borderRadius: "20px", marginBottom: "25px" }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
                <div>
                    <div style={{ fontSize: "11px", fontWeight: "800", color: "#94a3b8", textTransform: "uppercase", marginBottom: "5px" }}>Email Reference</div>
                    <div style={{ fontSize: "14px", fontWeight: "600", color: "#334155" }}>{faculty.email}</div>
                </div>
                <div>
                    <div style={{ fontSize: "11px", fontWeight: "800", color: "#94a3b8", textTransform: "uppercase", marginBottom: "5px" }}>Department</div>
                    <div style={{ fontSize: "14px", fontWeight: "600", color: "#334155" }}>{faculty.department || "Standard"}</div>
                </div>
            </div>
        </div>

        <div style={{ marginBottom: "0" }}>
          <h4 style={{ margin: "0 0 10px 0", color: "#1e293b", fontSize: "15px" }}>Faculty Narrative</h4>
          <p style={{ fontSize: "14px", color: "#64748b", lineHeight: "1.7", margin: 0 }}>{faculty.about || "No professional summary provided by the faculty member yet. Remind them to update their biography for better collaboration visibility."}</p>
        </div>
      </div>
    </div>
  );
}

export default FacultyStatus;
