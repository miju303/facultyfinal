import React, { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { useUser } from "../context/UserContext";
import { facultyApi } from "../services/api";
import { 
  Award, 
  CheckCircle, 
  Clock, 
  TrendingUp,
  Loader2,
  AlertCircle
} from "lucide-react";

function FacultyDashboard() {
  const { user, loading, logout } = useUser();
  const [profile, setProfile] = useState(null);
  const [dataLoading, setDataLoading] = useState(true);
  const [timeLeft, setTimeLeft] = useState("");

  useEffect(() => {
    if (!loading && user) {
      const fetchProfile = async () => {
        try {
          setDataLoading(true);
          const res = await facultyApi.getProfile(user.id);
          setProfile(res.data);
        } catch (error) {
          console.error("Error fetching faculty profile:", error);
          setProfile(null);
        } finally {
          setDataLoading(false);
        }
      };
      fetchProfile();
    } else if (!loading && !user) {
      setDataLoading(false);
    }
  }, [user, loading]);

  useEffect(() => {
    const interval = setInterval(() => {
      if (profile?.profileDeadline) {
        const diff = new Date(profile.profileDeadline) - new Date();

        if (diff <= 0) {
          setTimeLeft("Deadline Passed");
        } else {
          const minutes = Math.floor(diff / 60000);
          const seconds = Math.floor((diff % 60000) / 1000);
          setTimeLeft(`${minutes}m ${seconds}s`);
        }
      } else {
        setTimeLeft("N/A");
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [profile?.profileDeadline]);

  if (loading || dataLoading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "80vh", flexDirection: "column", gap: "20px" }}>
        <Loader2 className="animate-spin" size={40} color="#3b82f6" />
        <p style={{ color: "#64748b", fontWeight: "600" }}>Loading your dashboard...</p>
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;

  if (!profile) {
    return (
      <div style={{ padding: '40px', textAlign: 'center', background: "white", maxWidth: "600px", margin: "40px auto", borderRadius: "24px", boxShadow: "0 10px 25px -5px rgba(0,0,0,0.1)" }}>
        <div style={{ width: "80px", height: "80px", background: "#fee2e2", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px" }}>
          <AlertCircle size={40} color="#ef4444" />
        </div>
        <h2 style={{ color: '#1e293b', margin: "0 0 10px 0", fontSize: "24px" }}>Profile Unavailable</h2>
        <p style={{ color: "#64748b", lineHeight: "1.6" }}>We couldn't retrieve your profile data. This might be due to a session timeout or a network issue.</p>
        <button 
          onClick={logout} 
          style={{ padding: "14px 28px", background: "#3b82f6", color: "white", border: "none", borderRadius: "12px", cursor: "pointer", marginTop: "25px", fontWeight: "700", boxShadow: "0 4px 6px -1px rgba(59, 130, 246, 0.3)" }}
        >
          Return to Login
        </button>
      </div>
    );
  }

  return (
    <div>
      <div style={{ marginBottom: "35px" }}>
        <h1 style={{ color: "#1e293b", margin: 0, fontSize: "28px", fontWeight: "800" }}>Dashboard Overview</h1>
        <p style={{ color: "#64748b", marginTop: "8px", fontSize: "16px" }}>
          Welcome back, <span style={{ color: "#3b82f6", fontWeight: "700" }}>{profile?.name || 'Faculty'}</span>!
        </p>
      </div>

      {/* DASHBOARD CARDS */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
        gap: "24px",
        marginBottom: "35px"
      }}>
        <div style={{ background: "white", padding: "24px", borderRadius: "20px", boxShadow: "0 4px 6px -1px rgba(0,0,0,0.05)", border: "1px solid #f1f5f9" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
            <span style={{ color: "#64748b", fontSize: "14px", fontWeight: "600", textTransform: "uppercase", letterSpacing: "0.05em" }}>Profile Completion</span>
            <div style={{ padding: "8px", background: "#ecfdf5", borderRadius: "10px" }}>
                <CheckCircle color="#10b981" size={20} />
            </div>
          </div>
          <div style={{ fontSize: "36px", fontWeight: "800", color: "#1e293b" }}>{profile?.profileCompletion || 0}%</div>
          <div style={{ width: "100%", background: "#f1f5f9", height: "8px", borderRadius: "4px", marginTop: "20px", overflow: "hidden" }}>
            <div style={{ 
              width: `${profile?.profileCompletion || 0}%`, 
              height: "100%", 
              background: "linear-gradient(90deg, #10b981, #34d399)",
              borderRadius: "4px"
            }} />
          </div>
        </div>

        <div style={{ background: "white", padding: "24px", borderRadius: "20px", boxShadow: "0 4px 6px -1px rgba(0,0,0,0.05)", border: "1px solid #f1f5f9" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
            <span style={{ color: "#64748b", fontSize: "14px", fontWeight: "600", textTransform: "uppercase", letterSpacing: "0.05em" }}>Research Score</span>
            <div style={{ padding: "8px", background: "#f5f3ff", borderRadius: "10px" }}>
                <TrendingUp color="#8b5cf6" size={20} />
            </div>
          </div>
          <div style={{ fontSize: "36px", fontWeight: "800", color: "#1e293b" }}>{profile?.researchScore || 0}</div>
          <p style={{ color: "#94a3b8", fontSize: "13px", marginTop: "12px" }}>Calculated from publications and projects</p>
        </div>

        <div style={{ background: "white", padding: "24px", borderRadius: "20px", boxShadow: "0 4px 6px -1px rgba(0,0,0,0.05)", border: "1px solid #f1f5f9" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
            <span style={{ color: "#64748b", fontSize: "14px", fontWeight: "600", textTransform: "uppercase", letterSpacing: "0.05em" }}>Badges & Awards</span>
            <div style={{ padding: "8px", background: "#eff6ff", borderRadius: "10px" }}>
                <Award color="#3b82f6" size={20} />
            </div>
          </div>
          <div style={{ fontSize: "36px", fontWeight: "800", color: "#1e293b" }}>{Array.isArray(profile?.badges) ? profile.badges.length : 0}</div>
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginTop: "15px" }}>
            {Array.isArray(profile?.badges) && profile.badges.length > 0 ? profile.badges.map((badge, idx) => (
              <span key={idx} style={{ 
                background: "#f8fafc", 
                color: "#475569", 
                fontSize: "12px", 
                padding: "4px 12px", 
                borderRadius: "8px",
                fontWeight: "600",
                border: "1px solid #e2e8f0"
              }}>
                {badge}
              </span>
            )) : <span style={{ fontSize: "12px", color: "#94a3b8" }}>No badges yet</span>}
          </div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.5fr 1fr", gap: "30px" }}>
        {/* ACTIVITY TIMELINE */}
        <div style={{ background: "white", padding: "30px", borderRadius: "24px", boxShadow: "0 4px 6px -1px rgba(0,0,0,0.05)", border: "1px solid #f1f5f9" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "30px" }}>
            <Clock size={20} color="#64748b" />
            <h3 style={{ margin: 0, color: "#1e293b", fontSize: "18px", fontWeight: "700" }}>Recent Activities</h3>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "0" }}>
            {Array.isArray(profile?.activities) && profile.activities.length > 0 ? profile.activities.map((activity, idx) => (
              <div key={idx} style={{ display: "flex", gap: "20px" }}>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                  <div style={{ 
                    width: "12px", 
                    height: "12px", 
                    borderRadius: "50%", 
                    background: idx === 0 ? "#3b82f6" : "#e2e8f0",
                    border: "3px solid white",
                    boxShadow: "0 0 0 1px #e2e8f0",
                    zIndex: 2
                  }} />
                  {idx !== profile.activities.length - 1 && (
                    <div style={{ width: "2px", flex: 1, background: "#f1f5f9", marginTop: "0", marginBottom: "0" }} />
                  )}
                </div>
                <div style={{ paddingBottom: "25px", flex: 1 }}>
                  <div style={{ fontSize: "15px", fontWeight: "700", color: "#334155" }}>{activity?.type}</div>
                  <div style={{ fontSize: "14px", color: "#64748b", marginTop: "4px" }}>{activity?.description}</div>
                  <div style={{ fontSize: "12px", color: "#94a3b8", marginTop: "8px", fontWeight: "500" }}>
                    {activity?.timestamp ? new Date(activity.timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : "Recently"}
                  </div>
                </div>
              </div>
            )) : (
                <div style={{ textAlign: "center", padding: "40px", color: "#94a3b8" }}>
                    <p>No recent activity data available.</p>
                </div>
            )}
          </div>
        </div>

        {/* PROFILE TIPS & ALERTS */}
        <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
          {(profile?.profileCompletion || 0) < 50 && (
            <div style={{
              background: "linear-gradient(135deg, #fff1f2 0%, #fff5f5 100%)",
              padding: "25px",
              borderRadius: "24px",
              border: "1px solid #fecaca",
              color: "#991b1b",
              boxShadow: "0 4px 12px rgba(225, 29, 72, 0.05)"
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "15px" }}>
                <AlertCircle size={20} />
                <h4 style={{ margin: 0, fontSize: "16px", fontWeight: "700" }}>Action Required</h4>
              </div>
              <p style={{ fontSize: "14px", margin: 0, lineHeight: "1.6", opacity: 0.9, marginBottom: "12px" }}>
                Your profile is only {profile?.profileCompletion || 0}% complete. Please update to maintain compliance.
              </p>
              {profile?.profileDeadline && (
                <div style={{ background: "rgba(255,255,255,0.5)", padding: "12px", borderRadius: "12px", border: "1px solid #fecaca" }}>
                    <div style={{ fontSize: "12px", textTransform: "uppercase", fontWeight: "800", color: "#b91c1c", marginBottom: "4px" }}>Submission Deadline</div>
                    <div style={{ fontSize: "20px", fontWeight: "900", color: "#1e293b", fontFamily: "monospace" }}>{timeLeft}</div>
                </div>
              )}
            </div>
          )}

          <div style={{
            background: "linear-gradient(135deg, #f0fdf4 0%, #f7fee7 100%)",
            padding: "25px",
            borderRadius: "24px",
            border: "1px solid #bbf7d0",
            color: "#166534",
            boxShadow: "0 4px 12px rgba(22, 163, 74, 0.05)"
          }}>
            <h4 style={{ margin: "0 0 12px 0", fontSize: "16px", fontWeight: "700" }}>💡 Research Insight</h4>
            <p style={{ fontSize: "14px", margin: 0, lineHeight: "1.6", opacity: 0.9 }}>
              Faculty members who update their publications monthly show 40% higher engagement in departmental research initiatives. Keep your portfolio fresh!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default FacultyDashboard;