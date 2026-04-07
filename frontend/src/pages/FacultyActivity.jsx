import React, { useState, useEffect, useCallback } from "react";
import { Navigate } from "react-router-dom";
import { useUser } from "../context/UserContext";
import api from "../services/api";
import { Save, Activity, Loader2, Calendar, Target, Award, Rocket, BookOpen } from "lucide-react";

function FacultyActivity() {
  const { user, loading, refreshUser } = useUser();
  const currentMonth = new Date().toLocaleString('default', { month: 'long' });
  const currentYear = new Date().getFullYear();

  const [activity, setActivity] = useState({
    fdp: 0,
    workshop: 0,
    paper: 0,
    eventConduct: 0,
    hackathon: 0,
    patent: 0, // Added patent as it exists in entity
    month: currentMonth,
    year: currentYear
  });
  const [dataLoading, setDataLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const fetchActivity = useCallback(async () => {
    try {
      setDataLoading(true);
      const res = await api.get('/activities/my');
      console.log(res.data);
      // Find activity for current month/year if exists
      const current = Array.isArray(res.data) 
        ? res.data.find(a => a.month === currentMonth && a.year === currentYear) 
        : null;
        
      if (current) {
          setActivity(prev => ({ ...prev, ...current }));
      }
    } catch (error) {
      console.error("Error fetching activity:", error);
    } finally {
      setDataLoading(false);
    }
  }, [currentMonth, currentYear]);

  useEffect(() => {
    if (!loading && user) {
      fetchActivity();
    } else if (!loading && !user) {
      setDataLoading(false);
    }
  }, [loading, user, fetchActivity]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setIsSaving(true);
      // Secure local state synchronization
      const payload = { ...activity };
      const saveRes = await api.post("/activities/save", payload);
      console.log(saveRes.data);
      alert("Monthly performance metrics updated! ✅");
      
      if (refreshUser) refreshUser();
      await fetchActivity(); // Sync after save
    } catch (error) {
      console.error("Activity update failed:", error);
      alert("Failed to synchronize activities. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  if (loading || dataLoading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "80vh", flexDirection: "column", gap: "20px" }}>
        <Loader2 className="animate-spin" size={40} color="#3b82f6" />
        <p style={{ color: "#64748b", fontWeight: "600" }}>Analyzing performance metrics...</p>
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;

  const cardStyle = {
      background: "white", 
      padding: "20px", 
      borderRadius: "20px", 
      border: "1px solid #f1f5f9",
      boxShadow: "0 4px 6px -1px rgba(0,0,0,0.05)"
  };

  return (
    <div style={{ maxWidth: "800px", margin: "0 auto", paddingBottom: "40px" }}>
      <div style={{ background: "white", padding: "45px", borderRadius: "28px", boxShadow: "0 10px 25px -5px rgba(0,0,0,0.05)", border: "1px solid #f1f5f9" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "40px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
            <div style={{ padding: "16px", background: "#f0fdf4", borderRadius: "16px", boxShadow: "0 4px 12px rgba(22, 101, 52, 0.1)" }}>
                <Activity color="#166534" size={32} />
            </div>
            <div>
                <h2 style={{ margin: 0, color: "#1e293b", fontSize: "24px", fontWeight: "800" }}>Monthly Performance Metrics</h2>
                <div style={{ display: "flex", alignItems: "center", gap: "8px", marginTop: "5px", color: "#64748b", fontWeight: "700" }}>
                    <Calendar size={14} />
                    <span>{activity.month} {activity.year} Session</span>
                </div>
            </div>
            </div>
        </div>

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "30px" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
             <ActivityInput 
                icon={<BookOpen size={18} color="#3b82f6" />}
                label="FDPs Attended" 
                value={activity.fdp} 
                onChange={v => setActivity({...activity, fdp: v})} 
                color="#eff6ff"
             />
             <ActivityInput 
                icon={<Award size={18} color="#f59e0b" />}
                label="Workshops Involved" 
                value={activity.workshop} 
                onChange={v => setActivity({...activity, workshop: v})} 
                color="#fffbeb"
             />
             <ActivityInput 
                icon={<Target size={18} color="#8b5cf6" />}
                label="Accepted Papers" 
                value={activity.paper} 
                onChange={v => setActivity({...activity, paper: v})} 
                color="#f5f3ff"
             />
             <ActivityInput 
                icon={<Rocket size={18} color="#10b981" />}
                label="Events Spearheaded" 
                value={activity.eventConduct} 
                onChange={v => setActivity({...activity, eventConduct: v})} 
                color="#ecfdf5"
             />
          </div>
          
          <div style={{ ...cardStyle, background: "#f8fafc" }}>
            <label style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "15px", fontWeight: "800", fontSize: "14px", color: "#475569", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                <Activity size={18} color="#6366f1" /> Hackathons Participated
            </label>
            <input 
              type="number" 
              min="0"
              value={activity.hackathon} 
              onChange={(e) => setActivity({...activity, hackathon: parseInt(e.target.value) || 0})}
              style={{ width: "100%", padding: "16px", borderRadius: "14px", border: "1.5px solid #e2e8f0", fontSize: "18px", fontWeight: "800", color: "#1e293b" }}
            />
          </div>

          <button 
            type="submit" 
            disabled={isSaving}
            style={{ 
              marginTop: "10px", 
              padding: "18px", 
              background: "#166534", 
              color: "white", 
              border: "none", 
              borderRadius: "16px", 
              cursor: isSaving ? "not-allowed" : "pointer", 
              fontWeight: "800", 
              fontSize: "16px", 
              display: "flex", 
              alignItems: "center", 
              justifyContent: "center", 
              gap: "12px",
              opacity: isSaving ? 0.7 : 1,
              boxShadow: "0 15px 25px -5px rgba(22, 101, 52, 0.2)",
              transition: "all 0.2s"
            }}
          >
            {isSaving ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />}
            {isSaving ? "Synchronizing..." : "Finalize Performance Update"}
          </button>
        </form>
      </div>
    </div>
  );
}

const ActivityInput = ({ label, value, onChange, icon, color }) => (
    <div style={{ background: "white", padding: "20px", borderRadius: "20px", border: "1px solid #f1f5f9", boxShadow: "0 4px 6px -1px rgba(0,0,0,0.02)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "12px" }}>
            <div style={{ padding: "8px", background: color, borderRadius: "8px" }}>{icon}</div>
            <label style={{ fontSize: "12px", fontWeight: "800", color: "#64748b", textTransform: "uppercase", letterSpacing: "0.02em" }}>{label}</label>
        </div>
        <input 
            type="number" 
            min="0"
            value={value} 
            onChange={(e) => onChange(parseInt(e.target.value) || 0)}
            style={{ width: "100%", padding: "12px", borderRadius: "12px", border: "1px solid #e2e8f0", fontSize: "16px", fontWeight: "700", outline: "none" }}
        />
    </div>
);

export default FacultyActivity;
