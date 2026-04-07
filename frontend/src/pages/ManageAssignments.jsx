import React, { useState, useEffect, useCallback } from "react";
import { Navigate } from "react-router-dom";
import { useUser } from "../context/UserContext";
import { adminApi, hodApi, assignmentApi } from "../services/api";
import { Plus, ListChecks, Calendar, User as UserIcon, Loader2, AlertCircle, CheckCircle2, Clock } from "lucide-react";

function ManageAssignments() {
  const { user, loading } = useUser();
  const [faculties, setFaculties] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [dataLoading, setDataLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [newAssignment, setNewAssignment] = useState({
    facultyId: "",
    title: "",
    submissionDate: "",
    status: "PENDING"
  });

  const role = user?.role?.toLowerCase() || '';

  const fetchData = useCallback(async () => {
    try {
      setDataLoading(true);
      
      // Fetch faculties for selection
      const fRes = role === "hod" ? await hodApi.getFaculties() : await adminApi.getFaculties();
      setFaculties(Array.isArray(fRes.data) ? fRes.data : []);

      // Fetch assignments based on role
      let aRes;
      if (role === 'hod') {
          aRes = await assignmentApi.getDepartmentAssignments();
      } else {
          // Admin sees all? Or maybe we need a special admin endpoint?
          // For now, let's use all assignments if available
          aRes = await assignmentApi.getDepartmentAssignments(); 
      }
      
      setAssignments(Array.isArray(aRes.data) ? [...aRes.data].reverse() : []);
    } catch (error) {
      console.error("Error fetching assignments data:", error);
      setAssignments([]);
    } finally {
      setDataLoading(false);
    }
  }, [role]);

  useEffect(() => {
    if (!loading && user && (role === 'hod' || role === 'admin')) {
      fetchData();
    } else if (!loading && !user) {
      setDataLoading(false);
    }
  }, [user, loading, role, fetchData]);

  const handleAssign = async (e) => {
    e.preventDefault();
    if (!newAssignment.facultyId || !newAssignment.title || !newAssignment.submissionDate) {
        return alert("Please fill all required fields.");
    }
    try {
      await assignmentApi.assignTask({
        title: newAssignment.title,
        submissionDate: newAssignment.submissionDate,
        facultyId: newAssignment.facultyId
      });
      setShowModal(false);
      setNewAssignment({ facultyId: "", title: "", submissionDate: "", status: "PENDING" });
      fetchData();
      alert("Task successfully assigned to faculty! ✅");
    } catch (error) {
      console.error("Assignment failed:", error);
      alert("Failed to allocate task.");
    }
  };

  if (loading || dataLoading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "80vh", flexDirection: "column", gap: "20px" }}>
        <Loader2 className="animate-spin" size={40} color="#3b82f6" />
        <p style={{ color: "#64748b", fontWeight: "600" }}>Loading task allocations...</p>
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;
  if (role !== 'hod' && role !== 'admin') return <Navigate to="/dashboard" replace />;

  return (
    <div style={{ paddingBottom: "40px" }}>
      <div style={{ marginBottom: "35px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <h1 style={{ color: "#1e293b", margin: 0, fontSize: "28px", fontWeight: "800" }}>Task Allocation</h1>
          <p style={{ color: "#64748b", marginTop: "8px", fontSize: "16px" }}>Delegate and monitor faculty responsibilities</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          style={{ 
              padding: "12px 24px", 
              background: "#3b82f6", 
              color: "white", 
              border: "none", 
              borderRadius: "12px", 
              fontWeight: "700", 
              display: "flex", 
              alignItems: "center", 
              gap: "10px", 
              cursor: "pointer",
              boxShadow: "0 10px 15px -3px rgba(59, 130, 246, 0.3)",
              transition: "all 0.2s"
          }}
        >
          <Plus size={20} /> Assign New Task
        </button>
      </div>

      <div style={{ background: "white", borderRadius: "24px", boxShadow: "0 4px 12px rgba(0,0,0,0.05)", border: "1px solid #f1f5f9", overflow: "hidden" }}>
        <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
                <tr style={{ textAlign: "left" }}>
                <th style={{ padding: "15px 25px", color: "#64748b", fontSize: "12px", fontWeight: "700", textTransform: "uppercase" }}>Responsible Member</th>
                <th style={{ padding: "15px 25px", color: "#64748b", fontSize: "12px", fontWeight: "700", textTransform: "uppercase" }}>Task Objective</th>
                <th style={{ padding: "15px 25px", color: "#64748b", fontSize: "12px", fontWeight: "700", textTransform: "uppercase" }}>Deadline</th>
                <th style={{ padding: "15px 25px", color: "#64748b", fontSize: "12px", fontWeight: "700", textTransform: "uppercase" }}>Current Status</th>
                </tr>
            </thead>
            <tbody>
                {assignments.length > 0 ? assignments.map((a) => (
                <tr key={a.id} style={{ borderBottom: "1px solid #f8fafc" }}>
                    <td style={{ padding: "20px 25px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                            <div style={{ width: "32px", height: "32px", background: "#f1f5f9", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center" }}>
                                <UserIcon size={16} color="#64748b" />
                            </div>
                            <div style={{ fontWeight: "700", color: "#1e293b" }}>{a.faculty?.name || "Unassigned"}</div>
                        </div>
                    </td>
                    <td style={{ padding: "20px 25px" }}>
                        <div style={{ fontWeight: "600", color: "#334155", fontSize: "14px" }}>{a.title}</div>
                    </td>
                    <td style={{ padding: "20px 25px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px", color: "#64748b", fontSize: "13px", fontWeight: "600" }}>
                        <Calendar size={14} /> {new Date(a.submissionDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                    </div>
                    </td>
                    <td style={{ padding: "20px 25px" }}>
                    <span style={{ 
                        padding: "4px 12px", 
                        borderRadius: "8px", 
                        fontSize: "11px", 
                        fontWeight: "800",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "6px",
                        background: (a.status === 'SUBMITTED' || a.status === 'COMPLETED') ? '#ecfdf5' : a.status === 'PENDING' ? '#fffbeb' : '#fff1f2',
                        color: (a.status === 'SUBMITTED' || a.status === 'COMPLETED') ? '#10b981' : a.status === 'PENDING' ? '#d97706' : '#ef4444',
                        border: `1px solid ${(a.status === 'SUBMITTED' || a.status === 'COMPLETED') ? '#d1fae5' : a.status === 'PENDING' ? '#fef3c7' : '#fee2e2'}`
                    }}>
                        {(a.status === 'SUBMITTED' || a.status === 'COMPLETED') ? <CheckCircle2 size={12} /> : a.status === 'PENDING' ? <Clock size={12} /> : <AlertCircle size={12} />}
                        {a.status}
                    </span>
                    </td>
                </tr>
                )) : (
                <tr>
                    <td colSpan="4" style={{ textAlign: "center", padding: "80px 0", color: "#94a3b8" }}>
                        <ListChecks size={48} style={{ margin: "0 auto 20px", opacity: 0.2 }} />
                        <p style={{ margin: 0, fontWeight: "500" }}>No responsibilities have been assigned yet.</p>
                    </td>
                </tr>
                )}
            </tbody>
            </table>
        </div>
      </div>

      {showModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(15, 23, 42, 0.4)", backdropFilter: "blur(4px)", display: "flex", justifyContent: "center", alignItems: "center", zIndex: 2000 }}>
          <div style={{ background: "white", padding: "35px", borderRadius: "28px", width: "100%", maxWidth: "500px", boxShadow: "0 25px 50px -12px rgba(0,0,0,0.25)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "30px" }}>
                <h2 style={{ margin: 0, color: "#1e293b", fontSize: "22px", fontWeight: "800" }}>Allocate New Responsibility</h2>
                <button onClick={() => setShowModal(false)} style={{ background: "#f1f5f9", border: "none", borderRadius: "50%", width: "32px", height: "32px", cursor: "pointer", color: "#64748b" }}>✕</button>
            </div>
            <form onSubmit={handleAssign} style={{ display: "flex", flexDirection: "column", gap: "25px" }}>
              <div style={inputGroupStyle}>
                <label style={labelStyle}>Assign To Faculty</label>
                <select 
                  required
                  value={newAssignment.facultyId}
                  onChange={(e) => setNewAssignment({...newAssignment, facultyId: e.target.value})}
                  style={inputStyle}
                >
                  <option value="">Choose a member...</option>
                  {faculties.map(f => (
                    <option key={f.id} value={f.id}>{f.name} — {f.designation || "Faculty"}</option>
                  ))}
                </select>
              </div>
              <div style={inputGroupStyle}>
                <label style={labelStyle}>Objective / Title</label>
                <input 
                  required
                  placeholder="e.g. Annual Accreditation Review"
                  value={newAssignment.title}
                  onChange={(e) => setNewAssignment({...newAssignment, title: e.target.value})}
                  style={inputStyle}
                />
              </div>
              <div style={inputGroupStyle}>
                <label style={labelStyle}>Target Completion Date</label>
                <input 
                  type="date"
                  required
                  value={newAssignment.submissionDate}
                  onChange={(e) => setNewAssignment({...newAssignment, submissionDate: e.target.value})}
                  style={inputStyle}
                />
              </div>
              <div style={{ display: "flex", gap: "15px", marginTop: "10px" }}>
                <button type="submit" style={primaryBtnStyle}>Dispatch Assignment</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

const inputGroupStyle = { display: "flex", flexDirection: "column", gap: "8px" };
const labelStyle = { fontSize: "12px", fontWeight: "800", color: "#64748b", textTransform: "uppercase", letterSpacing: "0.02em" };
const inputStyle = { padding: "14px", borderRadius: "12px", border: "1px solid #e2e8f0", fontSize: "15px", background: "#f8fafc", outline: "none" };
const primaryBtnStyle = { flex: 1, padding: "16px", background: "#3b82f6", color: "white", border: "none", borderRadius: "14px", fontWeight: "800", fontSize: "16px", cursor: "pointer", boxShadow: "0 10px 15px -3px rgba(59, 130, 246, 0.2)" };

export default ManageAssignments;
