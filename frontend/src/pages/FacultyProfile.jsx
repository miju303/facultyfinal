import React, { useState, useEffect, useCallback } from "react";
import { Navigate } from "react-router-dom";
import { useUser } from "../context/UserContext";
import api, { facultyApi, documentApi } from "../services/api";
import { Save, FileUp, CheckCircle, AlertCircle, Loader2, User, BookOpen, Award, Briefcase, FileText, Globe } from "lucide-react";

function FacultyProfile() {
    const { user, loading, refreshUser } = useUser();
    const [profile, setProfile] = useState({
        name: "",
        email: "",
        phone: "",
        department: "",
        designation: "",
        about: "",
        profilePhotoPath: "",
        certifications: [],
        publications: [],
        projects: [],
        patents: [],
        workshops: [],
        profileCompletion: 0,
        researchScore: 0
    });

    const [dataLoading, setDataLoading] = useState(true);
    const [saveStatus, setSaveStatus] = useState({ type: "", message: "" });
    const [uploadNames, setUploadNames] = useState({
        certification: "",
        publication: "",
        project: "",
        patent: "",
        workshop: ""
    });
    const [isSaving, setIsSaving] = useState(false);
    const [uploadingType, setUploadingType] = useState(null);

    const fetchData = useCallback(async () => {
        if (!user || !user.id) return;
        
        try {
            setDataLoading(true);
            const facultyId = user.id;
            
            const [profRes, certsRes, pubsRes, projsRes, patsRes, worksRes] = await Promise.all([
                facultyApi.getProfile(),
                documentApi.getCertifications(),
                documentApi.getPublications(),
                documentApi.getProjects(),
                documentApi.getPatents(),
                documentApi.getWorkshops()
            ]);
 
            setProfile({
                ...profRes.data,
                certifications: Array.isArray(certsRes.data) ? certsRes.data : [],
                publications: Array.isArray(pubsRes.data) ? pubsRes.data : [],
                projects: Array.isArray(projsRes.data) ? projsRes.data : [],
                patents: Array.isArray(patsRes.data) ? patsRes.data : [],
                workshops: Array.isArray(worksRes.data) ? worksRes.data : []
            });
        } catch (error) {
            console.error("Error fetching faculty data:", error);
        } finally {
            setDataLoading(false);
        }
    }, [user]);

    useEffect(() => {
        if (!loading && user) {
            fetchData();
        } else if (!loading && !user) {
            setDataLoading(false);
        }
    }, [user, loading, fetchData]);

    if (loading || dataLoading) {
        return (
            <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "80vh", flexDirection: "column", gap: "20px" }}>
                <Loader2 className="animate-spin" size={40} color="#3b82f6" />
                <p style={{ color: "#64748b", fontWeight: "600" }}>Retrieving your academic dossier...</p>
            </div>
        );
    }

    if (!user) return <Navigate to="/login" replace />;

    const handleChange = (e) => {
        setProfile({ ...profile, [e.target.name]: e.target.value });
    };

    const handleUploadNameChange = (e) => {
        setUploadNames({ ...uploadNames, [e.target.name]: e.target.value });
    };

    const handleFileUpload = async (e, type) => {
        const file = e.target.files[0];
        if (!file) return;

        const name = uploadNames[type] || `New ${type}`;
        
        try {
            setSaveStatus({ type: "info", message: `Synchronizing ${type} with server...` });
            setUploadingType(type);
            
            if (type === "photo") {
                const fd = new FormData();
                fd.append('file', file);
                
                try {
                    const response = await api.post('/profile/upload-photo', fd, { headers: { 'Content-Type': 'multipart/form-data' }});
                    setProfile(prev => ({ ...prev, profilePhotoPath: response.data.url }));
                    if (refreshUser) refreshUser();
                } catch (err) {
                    console.error(err);
                    alert("Photo upload failed");
                }
            } else {
                const formData = new FormData();
                formData.append('file', file);
                
                const fieldName = type === 'certification' ? 'certificate_name' : 
                                type === 'publication' ? 'publication_title' : 
                                type === 'project' ? 'project_title' : 
                                type === 'patent' ? 'patent_title' : 'workshop_name';
                
                formData.append(fieldName, name);
                
                const uploadMethodMap = {
                    certification: documentApi.uploadCertification,
                    publication: documentApi.uploadPublication,
                    project: documentApi.uploadProject,
                    patent: documentApi.uploadPatent,
                    workshop: documentApi.uploadWorkshop
                };
                
                await uploadMethodMap[type](formData);
            }

            setSaveStatus({ type: "success", message: `${type.toUpperCase()} verified and saved! ✅` });
            setUploadNames({ ...uploadNames, [type]: "" });
            fetchData(); // Full refresh to update score and completion
            if (refreshUser) refreshUser();

        } catch (error) {
            console.error(`Upload error for ${type}:`, error);
            setSaveStatus({ type: "error", message: `Transmission failed for ${type}.` });
        } finally {
            setUploadingType(null);
            setTimeout(() => setSaveStatus({ type: "", message: "" }), 4000);
        }
    };

    const saveDetails = async () => {
        if (!profile.name?.trim()) {
            setSaveStatus({ type: "error", message: "Professional name is required for identification." });
            return;
        }

        try {
            setIsSaving(true);
            setSaveStatus({ type: "info", message: "Synchronizing profile changes..." });
            
            const payload = {
                name: profile.name,
                phone: profile.phone,
                department: profile.department,
                designation: profile.designation,
                about: profile.about
            };

            const response = await api.post("/profile/update", payload);
            setSaveStatus({ type: "success", message: "Dossier synchronized successfully! ✅" });
            
            // Immediately update localized state with combined result from backend
            if (response.data && response.data.id) {
                setProfile(prev => ({
                    ...prev,
                    ...response.data
                }));
            }
            
            if (refreshUser) refreshUser();

        } catch (error) {
            console.error("Profile save error:", error.response?.data || error.message);
            setSaveStatus({ type: "error", message: "Server rejected profile update." });
        } finally {
            setIsSaving(false);
            setTimeout(() => setSaveStatus({ type: "", message: "" }), 4000);
        }
    };

    const sectionTitleStyle = { margin: "0 0 25px 0", color: "#1e293b", borderBottom: "2px solid #f1f5f9", paddingBottom: "15px", fontSize: "18px", fontWeight: "800", display: "flex", alignItems: "center", gap: "10px" };
    const labelStyle = { display: "block", fontSize: "12px", fontWeight: "800", color: "#64748b", marginBottom: "8px", textTransform: "uppercase", letterSpacing: "0.02em" };
    const inputStyle = { width: "100%", padding: "14px", borderRadius: "12px", border: "1px solid #e2e8f0", fontSize: "15px", background: "#f8fafc", outline: "none", transition: "all 0.2s" };

    return (
        <div style={{ maxWidth: "1100px", paddingBottom: "80px" }}>
            <div style={{ marginBottom: "35px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                    <h1 style={{ color: "#1e293b", margin: 0, fontSize: "28px", fontWeight: "800" }}>Faculty Dossier</h1>
                    <p style={{ color: "#64748b", marginTop: "8px", fontSize: "16px" }}>Manage your academic identity and research contributions</p>
                </div>
                <button
                    onClick={saveDetails}
                    disabled={isSaving}
                    style={{
                        padding: "14px 30px",
                        background: "#3b82f6",
                        color: "white",
                        border: "none",
                        borderRadius: "14px",
                        fontWeight: "800",
                        display: "flex",
                        alignItems: "center",
                        gap: "10px",
                        cursor: isSaving ? "not-allowed" : "pointer",
                        boxShadow: "0 10px 15px -3px rgba(59, 130, 246, 0.3)",
                        opacity: isSaving ? 0.7 : 1,
                        fontSize: "15px"
                    }}
                >
                    <Save size={20} /> {isSaving ? "Syncing..." : "Sync Dossier"}
                </button>
            </div>

            {saveStatus.message && (
                <div style={{
                    padding: "18px 24px",
                    borderRadius: "16px",
                    marginBottom: "30px",
                    display: "flex",
                    alignItems: "center",
                    gap: "12px",
                    background: saveStatus.type === "success" ? "#ecfdf5" : saveStatus.type === "error" ? "#fff1f2" : "#eff6ff",
                    color: saveStatus.type === "success" ? "#065f46" : saveStatus.type === "error" ? "#991b1b" : "#1e40af",
                    border: `1px solid ${saveStatus.type === "success" ? "#d1fae5" : saveStatus.type === "error" ? "#fee2e2" : "#dbeafe"}`,
                    boxShadow: "0 4px 6px -1px rgba(0,0,0,0.05)",
                    animation: "slideDown 0.3s ease"
                }}>
                    {saveStatus.type === "success" ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
                    <span style={{ fontWeight: "700" }}>{saveStatus.message}</span>
                </div>
            )}

            <div style={{ display: "grid", gridTemplateColumns: "320px 1fr", gap: "35px" }}>
                <aside style={{ display: "flex", flexDirection: "column", gap: "25px" }}>
                    <div style={{ background: "white", padding: "40px 30px", borderRadius: "28px", textAlign: "center", boxShadow: "0 4px 6px -1px rgba(0,0,0,0.05)", border: "1px solid #f1f5f9" }}>
                        <div style={{ position: "relative", width: "160px", height: "160px", margin: "0 auto 25px" }}>
                            <img
                                src={profile?.profilePhotoPath ? `http://localhost:8080${profile.profilePhotoPath}` : "/default-avatar.png"}
                                alt="profile"
                                style={{ width: "100%", height: "100%", borderRadius: "50%", objectFit: "cover", border: "5px solid #f8fafc", boxShadow: "0 15px 30px -5px rgba(0,0,0,0.1)" }}
                            />
                            <label style={{
                                position: "absolute",
                                bottom: "5px",
                                right: "5px",
                                background: "#3b82f6",
                                color: "white",
                                width: "42px",
                                height: "42px",
                                borderRadius: "50%",
                                display: "flex",
                                justifyContent: "center",
                                alignItems: "center",
                                cursor: "pointer",
                                border: "4px solid white",
                                boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
                                transition: "transform 0.2s"
                            }} className="hover-scale">
                                <FileUp size={20} />
                                <input type="file" style={{ display: "none" }} onChange={(e) => handleFileUpload(e, "photo")} disabled={uploadingType === "photo"} />
                            </label>
                        </div>
                        <h3 style={{ margin: "0 0 6px 0", color: "#1e293b", fontWeight: "800", fontSize: "20px" }}>{profile.name || "Member Name"}</h3>
                        <div style={{ display: "inline-block", padding: "4px 12px", background: "#f1f5f9", borderRadius: "8px", fontSize: "13px", fontWeight: "700", color: "#475569", marginBottom: "15px" }}>{profile.role}</div>
                        <p style={{ margin: 0, color: "#64748b", fontSize: "14px", fontWeight: "600" }}>{profile.designation || "No Designation Set"}</p>
                    </div>

                    <div style={{ background: "white", padding: "30px", borderRadius: "28px", boxShadow: "0 4px 6px -1px rgba(0,0,0,0.05)", border: "1px solid #f1f5f9" }}>
                         <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "15px" }}>
                            <h4 style={{ margin: 0, color: "#991b1b", fontSize: "14px", fontWeight: "800", textTransform: "uppercase" }}>Completion</h4>
                            <span style={{ fontSize: "18px", fontWeight: "900", color: "#1e293b" }}>{profile.profileCompletion}%</span>
                         </div>
                        <div style={{ width: "100%", background: "#f1f5f9", height: "8px", borderRadius: "4px", overflow: "hidden" }}>
                            <div style={{ width: `${profile.profileCompletion}%`, height: "100%", background: "#ef4444", borderRadius: "4px", transition: "width 0.8s ease" }} />
                        </div>
                        <p style={{ margin: "15px 0 0", color: "#64748b", fontSize: "12px", lineHeight: "1.5" }}>Complete your academic bio and documents to reach 100%.</p>
                    </div>

                    <div style={{ background: "linear-gradient(135deg, #1e293b 0%, #334155 100%)", padding: "30px", borderRadius: "28px", color: "white", boxShadow: "0 10px 25px -5px rgba(0,0,0,0.1)" }}>
                        <h4 style={{ margin: "0 0 5px 0", opacity: 0.8, fontSize: "12px", fontWeight: "800", textTransform: "uppercase" }}>Research Impact</h4>
                        <div style={{ fontSize: "42px", fontWeight: "900", margin: "10px 0" }}>{profile.researchScore}</div>
                        <div style={{ height: "4px", background: "rgba(255,255,255,0.1)", borderRadius: "2px", margin: "15px 0" }}>
                             <div style={{ width: `${Math.min(profile.researchScore, 100)}%`, height: "100%", background: "#8b5cf6", borderRadius: "2px" }} />
                        </div>
                        <p style={{ margin: 0, fontSize: "12px", opacity: 0.7 }}>Derived from verified publications, patents, and projects.</p>
                    </div>
                </aside>

                <main style={{ display: "flex", flexDirection: "column", gap: "35px" }}>
                    <section style={{ background: "white", padding: "35px", borderRadius: "28px", boxShadow: "0 4px 6px -1px rgba(0,0,0,0.05)", border: "1px solid #f1f5f9" }}>
                        <h3 style={sectionTitleStyle}><User size={20} color="#3b82f6" /> Professional Identity</h3>
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "25px" }}>
                            <div>
                                <label style={labelStyle}>Full Display Name</label>
                                <input name="name" value={profile.name} onChange={handleChange} style={inputStyle} placeholder="Enter your full name" />
                            </div>
                            <div>
                                <label style={labelStyle}>Institutional Email</label>
                                <input value={profile.email} style={{ ...inputStyle, background: "#f1f5f9", cursor: "not-allowed", color: "#94a3b8" }} readOnly />
                            </div>
                            <div>
                                <label style={labelStyle}>Primary Contact (+91)</label>
                                <input name="phone" value={profile.phone} onChange={handleChange} style={inputStyle} placeholder="+91 90000 00000" />
                            </div>
                            <div>
                                <label style={labelStyle}>Primary Department</label>
                                <select name="department" value={profile.department} onChange={handleChange} style={inputStyle}>
                                    <option value="">Select Department</option>
                                    <option value="CSE">CSE</option>
                                    <option value="AIML">AIML</option>
                                    <option value="AIDS">AIDS</option>
                                    <option value="ECE">ECE</option>
                                    <option value="MECH">MECH</option>
                                </select>
                            </div>
                             <div style={{ gridColumn: "1 / -1" }}>
                                <label style={labelStyle}>Current Designation</label>
                                <select name="designation" value={profile.designation} onChange={handleChange} style={inputStyle}>
                                    <option value="">Choose your role...</option>
                                    <option value="Professor">Professor</option>
                                    <option value="Associate Professor">Associate Professor</option>
                                    <option value="Assistant Professor">Assistant Professor</option>
                                    <option value="HOD">Department Head</option>
                                </select>
                            </div>
                            <div style={{ gridColumn: "1 / -1" }}>
                                <label style={labelStyle}>Professional Narrative / About</label>
                                <textarea name="about" value={profile.about} onChange={handleChange} style={{ ...inputStyle, height: "120px", resize: "none" }} placeholder="Highlight your research interests and academic background..." />
                            </div>
                        </div>
                    </section>

                    <section style={{ background: "white", padding: "35px", borderRadius: "28px", boxShadow: "0 4px 6px -1px rgba(0,0,0,0.05)", border: "1px solid #f1f5f9" }}>
                        <h3 style={sectionTitleStyle}><BookOpen size={20} color="#8b5cf6" /> Academic Contributions</h3>
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
                            {[
                                { id: 'publication', label: 'Research Publications', icon: <FileText size={16} /> },
                                { id: 'patent', label: 'Intellectual Patents', icon: <Globe size={16} /> },
                                { id: 'project', label: 'Major Projects', icon: <Briefcase size={16} /> },
                                { id: 'certification', label: 'Expert Certifications', icon: <Award size={16} /> },
                                { id: 'workshop', label: 'Workshops/FDPs', icon: <BookOpen size={16} /> }
                            ].map(item => (
                                <div key={item.id} style={{ padding: "20px", background: "#f8fafc", borderRadius: "20px", border: "1px solid #e2e8f0" }}>
                                    <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "15px", color: "#1e293b", fontWeight: "700", fontSize: "14px" }}>
                                        {item.icon} {item.label}
                                    </div>
                                    <input 
                                        name={item.id}
                                        value={uploadNames[item.id]}
                                        onChange={handleUploadNameChange}
                                        placeholder={`Title of ${item.id}...`}
                                        style={{ ...inputStyle, background: "white", padding: "10px", fontSize: "13px", marginBottom: "12px" }}
                                    />
                                    <div style={{ position: "relative" }}>
                                        <input type="file" onChange={(e) => handleFileUpload(e, item.id)} disabled={uploadingType === item.id} style={{ opacity: 0, position: "absolute", inset: 0, cursor: "pointer" }} />
                                        <div style={{ 
                                            padding: "10px", 
                                            border: "2px dashed #cbd5e1", 
                                            borderRadius: "10px", 
                                            fontSize: "12px", 
                                            fontWeight: "700", 
                                            color: "#64748b",
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "center",
                                            gap: "8px",
                                            background: uploadingType === item.id ? "#f1f5f9" : "transparent"
                                        }}>
                                            {uploadingType === item.id ? <Loader2 className="animate-spin" size={14} /> : <FileUp size={14} />}
                                            {uploadingType === item.id ? "Uploading..." : "Click to select file (PDF/JPG)"}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>

                    <section style={{ background: "white", padding: "35px", borderRadius: "28px", boxShadow: "0 4px 6px -1px rgba(0,0,0,0.05)", border: "1px solid #f1f5f9" }}>
                        <h3 style={sectionTitleStyle}><Award size={20} color="#10b981" /> Verified Portfolio</h3>
                        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
                             {['publications', 'patents', 'projects', 'certifications', 'workshops'].map(key => 
                                profile[key]?.length > 0 ? (
                                    <div key={key}>
                                        <div style={{ fontSize: "12px", fontWeight: "800", color: "#94a3b8", textTransform: "uppercase", marginBottom: "12px", letterSpacing: "0.05em" }}>{key}</div>
                                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                                            {profile[key].map((doc, i) => (
                                                <a 
                                                    key={i} 
                                                    href={`http://localhost:8080/uploads/${doc.filePath}`} 
                                                    target="_blank" rel="noreferrer"
                                                    style={{ 
                                                        padding: "12px 18px", 
                                                        background: "white", 
                                                        border: "1px solid #e2e8f0", 
                                                        borderRadius: "12px", 
                                                        fontSize: "13px", 
                                                        color: "#334155", 
                                                        fontWeight: "600",
                                                        textDecoration: "none",
                                                        display: "flex",
                                                        alignItems: "center",
                                                        gap: "10px",
                                                        boxShadow: "0 2px 4px rgba(0,0,0,0.02)"
                                                    }}
                                                >
                                                    <div style={{ width: "32px", height: "32px", background: "#f0fdf4", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", color: "#10b981" }}>
                                                        <FileText size={16} />
                                                    </div>
                                                    <span style={{ flex: 1, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{doc.title || doc.certificateName || doc.projectTitle || doc.patentTitle || doc.workshopName}</span>
                                                </a>
                                            ))}
                                        </div>
                                    </div>
                                ) : null
                             )}
                             {(!profile.publications?.length && !profile.patents?.length && !profile.projects?.length && !profile.certifications?.length && !profile.workshops?.length) && (
                                 <div style={{ textAlign: "center", padding: "40px", color: "#94a3b8", background: "#f8fafc", borderRadius: "20px", border: "1px dashed #e2e8f0" }}>
                                     <AlertCircle size={32} style={{ margin: "0 auto 10px", opacity: 0.3 }} />
                                     <p>No verified academic documents found in your portfolio.</p>
                                 </div>
                             )}
                        </div>
                    </section>
                </main>
            </div>
            
            <style>{`
                @keyframes slideDown { from { opacity: 0; transform: translateY(-10px); } to { opacity: 1; transform: translateY(0); } }
                .hover-scale:hover { transform: scale(1.1); }
            `}</style>
        </div>
    );
}

export default FacultyProfile;