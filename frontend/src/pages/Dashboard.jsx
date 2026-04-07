import React from "react";
import { useNavigate, Navigate } from "react-router-dom";
import { useUser } from "../context/UserContext";
import { User, LogOut, LayoutDashboard, ShieldCheck, Briefcase, Loader2, Sparkles, ArrowRight } from "lucide-react";

function Dashboard() {
  const { user, loading, logout } = useUser();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "80vh", flexDirection: "column", gap: "20px" }}>
        <Loader2 className="animate-spin" size={40} color="#3b82f6" />
        <p style={{ color: "#64748b", fontWeight: "600" }}>Verifying institutional identity...</p>
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;

  const role = user.role?.toUpperCase();

  return (
    <div style={{
      minHeight: "100vh",
      background: "#f8fafc",
      color: "#1e293b",
      padding: "40px"
    }}>
      <div style={{ maxWidth: "1000px", margin: "0 auto" }}>
        <div style={{ 
            background: "white", 
            borderRadius: "32px", 
            padding: "50px", 
            boxShadow: "0 20px 25px -5px rgba(0,0,0,0.05), 0 10px 10px -5px rgba(0,0,0,0.02)",
            border: "1px solid #f1f5f9",
            position: "relative",
            overflow: "hidden"
        }}>
          {/* Decorative Background */}
          <div style={{ position: "absolute", top: "-50px", right: "-50px", width: "200px", height: "200px", background: "radial-gradient(circle, rgba(59, 130, 246, 0.05) 0%, transparent 70%)", borderRadius: "50%" }} />
          
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "40px", position: "relative" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
              <div style={{
                width: "80px",
                height: "80px",
                background: "linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)",
                borderRadius: "24px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "white",
                boxShadow: "0 10px 15px -3px rgba(39, 99, 235, 0.3)"
              }}>
                <Sparkles size={40} />
              </div>
              <div>
                <h1 style={{ margin: 0, fontSize: "32px", fontWeight: "900", color: "#0f172a" }}>Welcome, {user.name}</h1>
                <p style={{ margin: "5px 0 0", color: "#64748b", fontSize: "16px", fontWeight: "600" }}>{user.department} Department • ID: #{user.id}</p>
              </div>
            </div>
            <button 
              onClick={handleLogout}
              style={{ padding: "12px 24px", borderRadius: "14px", border: "1px solid #fee2e2", background: "#fef2f2", color: "#ef4444", fontSize: "14px", fontWeight: "800", cursor: "pointer", display: "flex", alignItems: "center", gap: "10px", transition: "all 0.2s" }}
            >
              <LogOut size={18} /> Sign Out
            </button>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "30px", marginTop: "50px" }}>
            <div style={{ background: "#f8fafc", padding: "35px", borderRadius: "24px", border: "1px solid #e2e8f0" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "15px", marginBottom: "20px" }}>
                    <ShieldCheck size={28} color="#3b82f6" />
                    <h3 style={{ margin: 0, fontSize: "18px", fontWeight: "800", color: "#1e293b" }}>Authentication Profile</h3>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
                    <ProfileItem icon={<User size={16} />} label="Operational Role" value={role} color="#3b82f6" />
                    <ProfileItem icon={<Briefcase size={16} />} label="Entity Affiliation" value={user.department} color="#8b5cf6" />
                </div>
            </div>

            <div style={{ background: "linear-gradient(135deg, #1e293b 0%, #0f172a 100%)", padding: "35px", borderRadius: "24px", color: "white", boxShadow: "0 15px 30px -5px rgba(0,0,0,0.15)" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "15px", marginBottom: "20px" }}>
                    <LayoutDashboard size={28} color="#3b82f6" />
                    <h3 style={{ margin: 0, fontSize: "18px", fontWeight: "800" }}>Portal Navigation</h3>
                </div>
                <p style={{ margin: "0 0 30px 0", color: "#94a3b8", fontSize: "14px", lineHeight: "1.6", fontWeight: "500" }}>
                  Your account is fully synchronized with the {role} dashboard. All administrative and academic modules for your tier are active.
                </p>
                <button 
                  onClick={() => navigate(`/${role.toLowerCase()}/dashboard`)}
                  style={{ width: "100%", padding: "16px", background: "#3b82f6", color: "white", border: "none", borderRadius: "14px", fontWeight: "800", cursor: "pointer", fontSize: "15px", display: "flex", alignItems: "center", justifyContent: "center", gap: "10px", boxShadow: "0 4px 12px rgba(59, 130, 246, 0.3)" }}
                >
                  Enter Workspace Dossier <ArrowRight size={18} />
                </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const ProfileItem = ({ icon, label, value, color }) => (
    <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
        <div style={{ padding: "8px", background: "white", borderRadius: "8px", border: `1px solid ${color}20`, color: color }}>{icon}</div>
        <div>
            <span style={{ display: "block", fontSize: "11px", fontWeight: "800", color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.05em" }}>{label}</span>
            <span style={{ fontSize: "14px", fontWeight: "700", color: "#334155" }}>{value}</span>
        </div>
    </div>
);

export default Dashboard;
