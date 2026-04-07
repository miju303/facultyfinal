import React, { useState, useEffect, useCallback } from "react";
import { Navigate } from "react-router-dom";
import { useUser } from "../context/UserContext";
import { attendanceApi } from "../services/api";
import { CheckCircle, XCircle, Clock, Loader2, Calendar as CalendarIcon, AlertTriangle } from "lucide-react";

function AttendanceTracker() {
  const { user, loading } = useUser();
  const [logs, setLogs] = useState([]);
  const [dataLoading, setDataLoading] = useState(true);
  const [status, setStatus] = useState(null); // 'PRESENT' or 'ABSENT' for today

  const fetchAttendance = useCallback(async () => {
    try {
      setDataLoading(true);
      const todayString = new Date().toISOString().split('T')[0];
      
      // Fetch today's status using JWT
      const resToday = await attendanceApi.getMyAttendance(todayString, todayString);
      if (resToday.data && resToday.data.length > 0) {
        setStatus(resToday.data[0].status);
      } else {
        setStatus(null);
      }
      
      // Fetch last 30 days
      const monthAgo = new Date();
      monthAgo.setDate(monthAgo.getDate() - 30);
      const startString = monthAgo.toISOString().split('T')[0];
      
      const resAll = await attendanceApi.getMyAttendance(startString, todayString);
      setLogs(Array.isArray(resAll.data) ? [...resAll.data].reverse() : []);
    } catch (error) {
      console.error("Error fetching attendance:", error);
      setLogs([]);
    } finally {
      setDataLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!loading && user) {
      fetchAttendance();
    } else if (!loading && !user) {
      setDataLoading(false);
    }
  }, [user, loading, fetchAttendance]);

  const markAttendance = async (s) => {
    try {
      const todayString = new Date().toISOString().split('T')[0];
      // Backend should use Authentication to get user
      await attendanceApi.markAttendance({ date: todayString, status: s });
      setStatus(s);
      alert(`Successfully marked as ${s}! ✅`);
      fetchAttendance(); // Refresh logs
    } catch (error) {
      console.error("Failed to mark attendance:", error);
      alert("Failed to record attendance. Please try again.");
    }
  };

  if (loading || dataLoading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "80vh", flexDirection: "column", gap: "20px" }}>
        <Loader2 className="animate-spin" size={40} color="#3b82f6" />
        <p style={{ color: "#64748b", fontWeight: "600" }}>Syncing attendance records...</p>
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;

  return (
    <div style={{ maxWidth: "900px", margin: "0 auto", paddingBottom: "40px" }}>
      <div style={{ marginBottom: "35px" }}>
        <h1 style={{ color: "#1e293b", margin: 0, fontSize: "28px", fontWeight: "800" }}>Attendance Tracker</h1>
        <p style={{ color: "#64748b", marginTop: "8px", fontSize: "16px" }}>Log your daily presence and track historical records</p>
      </div>

      <div style={{ 
        background: "white", 
        padding: "40px", 
        borderRadius: "28px", 
        marginBottom: "35px", 
        textAlign: "center",
        boxShadow: "0 10px 25px -5px rgba(0,0,0,0.05)",
        border: "1px solid #f1f5f9"
      }}>
        <div style={{ display: "inline-flex", pading: "10px", background: "#f8fafc", borderRadius: "16px", marginBottom: "20px" }}>
            <CalendarIcon size={20} color="#64748b" style={{ margin: "10px" }} />
            <span style={{ padding: "10px", fontWeight: "700", color: "#1e293b" }}>
                {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </span>
        </div>
        
        <div style={{ margin: "20px 0 40px" }}>
            {status ? (
            <div style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", gap: "15px" }}>
                <div style={{ 
                    padding: "20px 40px", 
                    background: status === 'PRESENT' ? "#ecfdf5" : "#fff1f2", 
                    borderRadius: "24px", 
                    border: `2px solid ${status === 'PRESENT' ? "#10b981" : "#ef4444"}`,
                    boxShadow: `0 8px 16px -4px ${status === 'PRESENT' ? "rgba(16, 185, 129, 0.1)" : "rgba(239, 68, 68, 0.1)"}`
                }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                        {status === 'PRESENT' ? <CheckCircle color="#10b981" size={32} /> : <XCircle color="#ef4444" size={32} />}
                        <span style={{ fontSize: "28px", fontWeight: "900", color: status === 'PRESENT' ? "#065f46" : "#991b1b" }}>
                        {status}
                        </span>
                    </div>
                </div>
                <p style={{ color: "#94a3b8", fontSize: "14px", fontWeight: "600" }}>Recorded at {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
            </div>
            ) : (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "25px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "10px", color: "#f59e0b", background: "#fffbeb", padding: "12px 24px", borderRadius: "12px", border: "1px solid #fef3c7" }}>
                    <AlertTriangle size={20} />
                    <span style={{ fontWeight: "700" }}>Active session: Please mark your status</span>
                </div>
                <div style={{ display: "flex", gap: "20px" }}>
                    <button 
                        onClick={() => markAttendance('PRESENT')}
                        style={{ 
                            padding: "16px 40px", 
                            background: "#10b981", 
                            color: "white", 
                            border: "none", 
                            borderRadius: "16px", 
                            fontWeight: "800", 
                            fontSize: "16px", 
                            cursor: "pointer",
                            boxShadow: "0 10px 15px -3px rgba(16, 185, 129, 0.3)",
                            transition: "all 0.2s"
                        }}
                    >
                        Mark Present
                    </button>
                    <button 
                        onClick={() => markAttendance('ABSENT')}
                        style={{ 
                            padding: "16px 40px", 
                            background: "#ef4444", 
                            color: "white", 
                            border: "none", 
                            borderRadius: "16px", 
                            fontWeight: "800", 
                            fontSize: "16px", 
                            cursor: "pointer",
                            boxShadow: "0 10px 15px -3px rgba(239, 68, 68, 0.3)",
                            transition: "all 0.2s"
                        }}
                    >
                        Mark Absent
                    </button>
                </div>
            </div>
            )}
        </div>
      </div>

      <div style={{ background: "white", padding: "35px", borderRadius: "28px", boxShadow: "0 4px 6px -1px rgba(0,0,0,0.05)", border: "1px solid #f1f5f9" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "30px" }}>
            <Clock size={22} color="#64748b" />
            <h3 style={{ margin: 0, color: "#1e293b", fontSize: "20px", fontWeight: "800" }}>Presence Logs (Last 30 Days)</h3>
        </div>
        
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))", gap: "15px" }}>
          {logs.length > 0 ? logs.map((log, i) => (
            <div key={log.id || i} style={{ 
                padding: "18px", 
                textAlign: "center", 
                background: "#f8fafc", 
                borderRadius: "16px", 
                border: "1px solid #e2e8f0",
                transition: "transform 0.2s"
            }}>
              <div style={{ fontSize: "13px", color: "#64748b", fontWeight: "700", marginBottom: "8px" }}>
                {new Date(log.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', weekday: 'short' })}
              </div>
              <div style={{ 
                fontWeight: "900", 
                color: log.status === 'PRESENT' ? "#10b981" : "#ef4444", 
                fontSize: "14px",
                letterSpacing: "0.05em"
              }}>
                {log.status}
              </div>
            </div>
          )) : (
              <div style={{ gridColumn: "1 / -1", textAlign: "center", padding: "40px", color: "#94a3b8" }}>
                  <p>No historical attendance records found for this period.</p>
              </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default AttendanceTracker;
