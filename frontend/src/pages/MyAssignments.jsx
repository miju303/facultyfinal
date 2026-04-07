import React, { useState, useEffect, useCallback } from "react";
import { Navigate } from "react-router-dom";
import { useUser } from "../context/UserContext";
import { assignmentApi } from "../services/api";
import { CheckCircle, Clock, AlertTriangle, Calendar as CalendarIcon, Loader2, ListTodo, CheckCircle2 } from "lucide-react";

function MyAssignments() {
  const { user, loading } = useUser();
  const [assignments, setAssignments] = useState([]);
  const [dataLoading, setDataLoading] = useState(true);

  const fetchAssignments = useCallback(async () => {
    try {
      setDataLoading(true);
      // Removed facultyId, now uses JWT on backend
      const res = await assignmentApi.getMyAssignments();
      setAssignments(Array.isArray(res.data) ? res.data : []);
    } catch (error) {
      console.error("Error fetching my assignments:", error);
      setAssignments([]);
    } finally {
      setDataLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!loading && user) {
      fetchAssignments();
    } else if (!loading && !user) {
      setDataLoading(false);
    }
  }, [user, loading, fetchAssignments]);

  const updateStatus = async (id, status) => {
    try {
      await assignmentApi.updateStatus(id, status);
      fetchAssignments();
      alert(`Assignment status synced as ${status}! ✅`);
    } catch (error) {
      console.error("Status update failed:", error);
      alert("Failed to sync assignment status.");
    }
  };

  const getStatusInfo = (a) => {
    const subDate = new Date(a.submissionDate);
    const isOverdue = (a.status !== 'SUBMITTED' && a.status !== 'COMPLETED') && subDate < new Date();
    
    if (a.status === 'SUBMITTED' || a.status === 'COMPLETED') return { label: 'Submitted', color: '#10b981', bg: '#ecfdf5', icon: <CheckCircle2 size={16} /> };
    if (isOverdue) return { label: 'Overdue', color: '#ef4444', bg: '#fff1f2', icon: <AlertTriangle size={16} /> };
    return { label: 'Pending', color: '#d97706', bg: '#fffbeb', icon: <Clock size={16} /> };
  };

  if (loading || dataLoading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "80vh", flexDirection: "column", gap: "20px" }}>
        <Loader2 className="animate-spin" size={40} color="#3b82f6" />
        <p style={{ color: "#64748b", fontWeight: "600" }}>Syncing your task list...</p>
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;

  return (
    <div style={{ maxWidth: "1000px", margin: "0 auto", paddingBottom: "40px" }}>
      <div style={{ marginBottom: "35px" }}>
        <h1 style={{ color: "#1e293b", margin: 0, fontSize: "28px", fontWeight: "800" }}>My Assignments</h1>
        <p style={{ color: "#64748b", marginTop: "8px", fontSize: "16px" }}>Track and complete responsibilities allocated by the department</p>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
        {assignments.length > 0 ? assignments.map((a) => {
          const s = getStatusInfo(a);
          return (
            <div key={a.id} style={{ 
                background: "white", 
                padding: "30px", 
                display: "flex", 
                justifyContent: "space-between", 
                alignItems: "center",
                borderRadius: "24px",
                boxShadow: "0 4px 6px -1px rgba(0,0,0,0.05)",
                border: "1px solid #f1f5f9",
                transition: "transform 0.2s"
            }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", alignItems: "center", gap: "15px", marginBottom: "12px" }}>
                  <span style={{ 
                    padding: "4px 12px", 
                    borderRadius: "8px", 
                    fontSize: "11px", 
                    fontWeight: "800",
                    background: s.bg,
                    color: s.color,
                    display: "flex",
                    alignItems: "center",
                    gap: "6px",
                    border: `1px solid ${s.bg === '#ecfdf5' ? '#d1fae5' : s.bg === '#fffbeb' ? '#fef3c7' : '#fee2e2'}`
                  }}>
                    {s.icon} {s.label}
                  </span>
                  <span style={{ color: "#64748b", fontSize: "13px", display: "flex", alignItems: "center", gap: "6px", fontWeight: "600" }}>
                    <CalendarIcon size={14} /> Due: {new Date(a.submissionDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                  </span>
                </div>
                <h3 style={{ margin: 0, color: "#1e293b", fontSize: "20px", fontWeight: "800" }}>{a.title}</h3>
                <div style={{ display: "flex", alignItems: "center", gap: "15px", marginTop: "12px" }}>
                    <p style={{ margin: 0, color: "#94a3b8", fontSize: "12px", fontWeight: "600" }}>Allocated: {new Date(a.assignedDate).toLocaleDateString()}</p>
                    <div style={{ width: "4px", height: "4px", background: "#e2e8f0", borderRadius: "50%" }} />
                    <p style={{ margin: 0, color: "#94a3b8", fontSize: "12px", fontWeight: "600" }}>Task ID: #{a.id?.toString().slice(-4)}</p>
                </div>
              </div>

              {a.status !== 'SUBMITTED' && a.status !== 'COMPLETED' ? (
                <button
                  onClick={() => updateStatus(a.id, 'SUBMITTED')}
                  style={{
                    padding: "14px 28px",
                    background: "#10b981",
                    color: "white",
                    border: "none",
                    borderRadius: "14px",
                    fontWeight: "800",
                    fontSize: "14px",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    boxShadow: "0 10px 15px -3px rgba(16, 185, 129, 0.2)",
                    transition: "all 0.2s"
                  }}
                >
                  <CheckCircle size={18} /> Mark as Complete
                </button>
              ) : (
                <div style={{ 
                    color: "#059669", 
                    fontWeight: "800", 
                    display: "flex", 
                    alignItems: "center", 
                    gap: "8px", 
                    background: "#ecfdf5", 
                    padding: "12px 24px", 
                    borderRadius: "12px",
                    fontSize: "14px",
                    border: "1px solid #d1fae5"
                }}>
                  <CheckCircle2 size={20} /> Submission Verified
                </div>
              )}
            </div>
          );
        }) : (
          <div style={{ 
              background: "white", 
              padding: "100px 40px", 
              textAlign: "center", 
              borderRadius: "28px", 
              border: "1px dashed #e2e8f0" 
          }}>
            <ListTodo size={64} style={{ opacity: 0.15, marginBottom: "25px", color: "#64748b" }} />
            <h3 style={{ color: "#1e293b", margin: "0 0 10px 0" }}>Clear Schedule</h3>
            <p style={{ color: "#94a3b8", margin: 0 }}>You have no active assignments allocated for this period.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default MyAssignments;
