import React, { useState, useEffect, useCallback } from "react";
import { Navigate } from "react-router-dom";
import { useUser } from "../context/UserContext";
import api, { achievementApi } from "../services/api";
import { Upload, Award, ExternalLink, Loader2, Plus, Calendar, FileText } from "lucide-react";

function AchievementUpload() {
  const { user, loading } = useUser();
  const [achievements, setAchievements] = useState([]);
  const [newAchievement, setNewAchievement] = useState({ type: "ACADEMIC", title: "", date: "" });
  const [isUploading, setIsUploading] = useState(false);
  const [file, setFile] = useState(null);
  const [dataLoading, setDataLoading] = useState(true);

  const fetchAchievements = useCallback(async () => {
    try {
      setDataLoading(true);
      const res = await achievementApi.getMyAchievements();
      console.log("[Achievement] Fetched:", res.data);
      setAchievements(Array.isArray(res.data) ? res.data : []);
    } catch (error) {
      console.error("[Achievement] Error fetching achievements:", error);
      setAchievements([]);
    } finally {
      setDataLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!loading && user) {
      fetchAchievements();
    } else if (!loading && !user) {
      setDataLoading(false);
    }
  }, [user, loading, fetchAchievements]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) return alert("Please select a certificate file.");
    
    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("title", newAchievement.title);
      formData.append("description", newAchievement.type); // mapping internal type to requested description
      formData.append("date", newAchievement.date);

      const response = await api.post("/achievement/save", formData);
      console.log("[Achievement] Upload successful:", response.data);
      alert("Achievement successfully recorded in your portfolio! ✅");
      
      setNewAchievement({ type: "ACADEMIC", title: "", date: "" });
      setFile(null);
      // Wait strictly for the fetch to rebuild the internal API cache
      await fetchAchievements();
    } catch (error) {
      console.error("[Achievement] Achievement upload error:", error);
      alert("Failed to process upload. Please ensure file size is within limits.");
    } finally {
      setIsUploading(false);
    }
  };

  if (loading || dataLoading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "80vh", flexDirection: "column", gap: "20px" }}>
        <Loader2 className="animate-spin" size={40} color="#f59e0b" />
        <p style={{ color: "#64748b", fontWeight: "600" }}>Syncing achievement portfolio...</p>
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;

  return (
    <div style={{ paddingBottom: "40px" }}>
      <div style={{ marginBottom: "35px" }}>
        <h1 style={{ color: "#1e293b", margin: 0, fontSize: "28px", fontWeight: "800" }}>Achievements & Awards</h1>
        <p style={{ color: "#64748b", marginTop: "8px", fontSize: "16px" }}>Document your professional milestones and excellence</p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1.5fr", gap: "35px" }}>
        <section style={{ height: "fit-content" }}>
          <div style={{ background: "white", padding: "35px", borderRadius: "28px", boxShadow: "0 4px 6px -1px rgba(0,0,0,0.05)", border: "1px solid #f1f5f9" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "30px" }}>
                <div style={{ padding: "10px", background: "#fffbeb", borderRadius: "12px" }}>
                    <Plus color="#d97706" size={24} />
                </div>
                <h2 style={{ margin: 0, color: "#1e293b", fontSize: "20px", fontWeight: "800" }}>Record New Achievement</h2>
            </div>

            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "25px" }}>
                <div style={inputGroupStyle}>
                    <label style={labelStyle}>Category</label>
                    <select 
                        value={newAchievement.type}
                        onChange={(e) => setNewAchievement({...newAchievement, type: e.target.value})}
                        style={inputStyle}
                    >
                        <option value="ACADEMIC">Academic Excellence</option>
                        <option value="RESEARCH">Research Contribution</option>
                        <option value="SPORT">Sports & Athletics</option>
                        <option value="OTHER">Other Recognition</option>
                    </select>
                </div>
                <div style={inputGroupStyle}>
                    <label style={labelStyle}>Achievement Description</label>
                    <input 
                        type="text" 
                        required
                        placeholder="e.g. Regional Hackathon Winner 2024"
                        value={newAchievement.title}
                        onChange={(e) => setNewAchievement({...newAchievement, title: e.target.value})}
                        style={inputStyle}
                    />
                </div>
                <div style={inputGroupStyle}>
                    <label style={labelStyle}>Conferral Date</label>
                    <input 
                        type="date" 
                        required
                        value={newAchievement.date}
                        onChange={(e) => setNewAchievement({...newAchievement, date: e.target.value})}
                        style={inputStyle}
                    />
                </div>
                <div style={inputGroupStyle}>
                    <label style={labelStyle}>Evidence (Certificate PDF/Image)</label>
                    <div style={{ position: "relative" }}>
                        <input type="file" onChange={(e) => setFile(e.target.files[0])} style={{ opacity: 0, position: "absolute", inset: 0, cursor: "pointer", zIndex: 2 }} />
                        <div style={{ padding: "14px", border: "2px dashed #e2e8f0", borderRadius: "12px", textAlign: "center", color: "#64748b", fontSize: "14px", fontWeight: "600", background: "#f8fafc" }}>
                            {file ? `Selected: ${file.name.slice(0, 20)}...` : "Choose accomplishment file"}
                        </div>
                    </div>
                </div>
                <button 
                    type="submit" 
                    disabled={isUploading}
                    style={{ 
                        marginTop: "10px", 
                        padding: "16px", 
                        background: "#d97706", 
                        color: "white", 
                        border: "none", 
                        borderRadius: "14px", 
                        cursor: isUploading ? "not-allowed" : "pointer", 
                        fontWeight: "800", 
                        fontSize: "16px",
                        display: "flex", 
                        alignItems: "center", 
                        justifyContent: "center", 
                        gap: "10px",
                        boxShadow: "0 10px 15px -3px rgba(217, 119, 6, 0.2)",
                        transition: "all 0.2s",
                        opacity: isUploading ? 0.7 : 1
                    }}
                >
                    {isUploading ? <Loader2 className="animate-spin" size={20} /> : <Upload size={20} />}
                    {isUploading ? "TRANSMITTING..." : "SAVE TO PORTFOLIO"}
                </button>
            </form>
          </div>
        </section>

        <section>
          <div style={{ background: "white", padding: "35px", borderRadius: "28px", boxShadow: "0 4px 6px -1px rgba(0,0,0,0.05)", border: "1px solid #f1f5f9", height: "100%" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "30px" }}>
                 <div style={{ padding: "10px", background: "#fef3c7", borderRadius: "12px" }}>
                    <Award color="#d97706" size={24} />
                </div>
                <h2 style={{ margin: 0, color: "#1e293b", fontSize: "20px", fontWeight: "800" }}>Achievement Portfolio</h2>
            </div>
            
            <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "20px" }}>
            {achievements.length > 0 ? achievements.map(ach => (
                <div key={ach?.id} style={{ 
                    padding: "25px", 
                    background: "#f8fafc", 
                    borderRadius: "20px", 
                    border: "1px solid #e2e8f0",
                    transition: "transform 0.2s"
                }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "15px" }}>
                    <span style={{ padding: "4px 12px", background: "#fffbeb", color: "#d97706", borderRadius: "8px", fontSize: "11px", fontWeight: "800", border: "1px solid #fef3c7" }}>{ach?.type}</span>
                    <div style={{ display: "flex", alignItems: "center", gap: "6px", color: "#94a3b8", fontSize: "12px", fontWeight: "600" }}>
                        <Calendar size={14} /> {ach?.date ? new Date(ach.date).toLocaleDateString() : "N/A"}
                    </div>
                </div>
                <h4 style={{ margin: "0 0 15px 0", color: "#1e293b", fontSize: "18px", fontWeight: "800" }}>{ach?.title}</h4>
                {ach?.certificateUrl ? (
                    <a 
                    href={`http://localhost:8080/uploads/${ach.certificateUrl}`} 
                    target="_blank" 
                    rel="noreferrer" 
                    style={{ 
                        display: "inline-flex", 
                        alignItems: "center", 
                        gap: "8px", 
                        fontSize: "14px", 
                        color: "#d97706", 
                        fontWeight: "800", 
                        textDecoration: "none",
                        background: "white",
                        padding: "10px 18px",
                        borderRadius: "10px",
                        border: "1px solid #fef3c7",
                        boxShadow: "0 2px 4px rgba(0,0,0,0.02)"
                    }}
                    >
                    <FileText size={16} /> View Credentials <ExternalLink size={14} />
                    </a>
                ) : (
                    <span style={{ color: "#94a3b8", fontSize: "12px", fontStyle: "italic" }}>No credential file attached</span>
                )}
                </div>
            )) : (
                <div style={{ textAlign: "center", padding: "80px 0", color: "#94a3b8" }}>
                    <div style={{ opacity: 0.2, marginBottom: "20px" }}><Award size={64} style={{ margin: "0 auto" }} /></div>
                    <p style={{ margin: 0, fontWeight: "600" }}>Your achievement portfolio is currently empty.</p>
                </div>
            )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

const inputGroupStyle = { display: "flex", flexDirection: "column", gap: "8px" };
const labelStyle = { fontSize: "12px", fontWeight: "800", color: "#64748b", textTransform: "uppercase", letterSpacing: "0.02em" };
const inputStyle = { padding: "14px", borderRadius: "12px", border: "1px solid #e2e8f0", fontSize: "15px", background: "#f8fafc", outline: "none" };

export default AchievementUpload;
