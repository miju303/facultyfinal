import React, { useEffect, useState, useCallback } from "react";
import { Navigate } from "react-router-dom";
import { useUser } from "../context/UserContext";
import { adminApi } from "../services/api";
import { 
  Search, 
  Trash2, 
  Edit, 
  UserPlus, 
  Shield, 
  Filter,
  Loader2,
  AlertCircle
} from "lucide-react";

function ManageFaculty() {
  const { user, loading } = useUser();
  const [faculties, setFaculties] = useState([]);
  const [dataLoading, setDataLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  
  const [selectedFaculty, setSelectedFaculty] = useState(null);
  const [newFaculty, setNewFaculty] = useState({ name: "", email: "", password: "", role: "FACULTY", department: "", designation: "" });
  const [newPassword, setNewPassword] = useState("");

  const role = user?.role?.toLowerCase() || '';

  const fetchFaculties = useCallback(async () => {
    try {
      setDataLoading(true);
      const response = await adminApi.getFaculties();
      setFaculties(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error("Error fetching faculties:", error);
      setFaculties([]);
    } finally {
      setDataLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!loading && user && role === 'admin') {
      fetchFaculties();
    } else if (!loading && !user) {
      setDataLoading(false);
    }
  }, []); // Step 5: Fix useEffect dependency warning

  if (loading || dataLoading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "80vh", flexDirection: "column", gap: "20px" }}>
        <Loader2 className="animate-spin" size={40} color="#3b82f6" />
        <p style={{ color: "#64748b", fontWeight: "600" }}>Loading faculty records...</p>
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;
  if (role !== 'admin') return <Navigate to="/dashboard" replace />;

  const handleCreate = async () => {
    if (!newFaculty.email || !newFaculty.password) return alert("Email and Password are required!");
    try {
      await adminApi.addFaculty(newFaculty);
      setShowAddModal(false);
      setNewFaculty({ name: "", email: "", password: "", role: "FACULTY", department: "", designation: "" });
      fetchFaculties();
      alert("User registered successfully! ✅");
    } catch (error) {
      alert("Registration failed. Please check if email already exists.");
    }
  };

  const handleUpdate = async () => {
    try {
      await adminApi.updateFaculty(selectedFaculty.id, selectedFaculty);
      setShowEditModal(false);
      fetchFaculties();
      alert("Profile updated! ✅");
    } catch (error) {
      alert("Update failed.");
    }
  };

  const handleResetPassword = async () => {
    if (!newPassword) return alert("Please enter a new password");
    try {
      await adminApi.resetPassword(selectedFaculty.id, newPassword);
      setShowPasswordModal(false);
      setNewPassword("");
      alert("Password changed successfully! ✅");
    } catch (error) {
      alert("Password reset failed.");
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("This will permanently delete the user. Continue?")) {
      try {
        await adminApi.deleteFaculty(id);
        fetchFaculties();
        alert("User removed. ✅");
      } catch (error) {
        alert("Deletion failed.");
      }
    }
  };

  const filtered = faculties.filter(f => {
    const matchesSearch = (f.name || "").toLowerCase().includes(searchTerm.toLowerCase()) || 
                          (f.email || "").toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = roleFilter === "ALL" || f.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  return (
    <div style={{ paddingBottom: "40px" }}>
      <div style={{ marginBottom: "35px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <h1 style={{ color: "#1e293b", margin: 0, fontSize: "28px", fontWeight: "800" }}>Faculty Registry</h1>
          <p style={{ color: "#64748b", marginTop: "8px", fontSize: "16px" }}>Comprehensive management of system users</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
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
          <UserPlus size={20} /> Add Faculty Member
        </button>
      </div>

      <div style={{ background: "white", borderRadius: "24px", boxShadow: "0 4px 12px rgba(0,0,0,0.05)", border: "1px solid #f1f5f9", overflow: "hidden" }}>
        <div style={{ padding: "20px 25px", borderBottom: "1px solid #f1f5f9", display: "flex", gap: "20px", alignItems: "center", background: "#f8fafc" }}>
          <div style={{ position: "relative", flex: 1 }}>
            <Search style={{ position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)", color: "#94a3b8" }} size={18} />
            <input
              placeholder="Search by name, email..."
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
          <div style={{ display: "flex", alignItems: "center", gap: "10px", minWidth: "200px" }}>
            <Filter size={18} color="#64748b" />
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              style={{
                flex: 1,
                padding: "12px",
                borderRadius: "12px",
                border: "1px solid #e2e8f0",
                fontSize: "14px",
                outline: "none",
                cursor: "pointer",
                background: "white"
              }}
            >
              <option value="ALL">All Privilege Levels</option>
              <option value="FACULTY">Faculty</option>
              <option value="HOD">Department Head (HOD)</option>
              <option value="ADMIN">Administrator</option>
            </select>
          </div>
        </div>

        <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
                <tr style={{ textAlign: "left" }}>
                <th style={{ padding: "15px 25px", color: "#64748b", fontSize: "12px", fontWeight: "700", textTransform: "uppercase", letterSpacing: "0.05em" }}>Member</th>
                <th style={{ padding: "15px 25px", color: "#64748b", fontSize: "12px", fontWeight: "700", textTransform: "uppercase", letterSpacing: "0.05em" }}>Affiliation</th>
                <th style={{ padding: "15px 25px", color: "#64748b", fontSize: "12px", fontWeight: "700", textTransform: "uppercase", letterSpacing: "0.05em" }}>Attributes</th>
                <th style={{ padding: "15px 25px", color: "#64748b", fontSize: "12px", fontWeight: "700", textTransform: "uppercase", letterSpacing: "0.05em", textAlign: "right" }}>Actions</th>
                </tr>
            </thead>
            <tbody>
                {filtered.map((f) => (
                <tr key={f.id} style={{ borderBottom: "1px solid #f8fafc", transition: "background 0.2s" }} className="table-row-hover">
                    <td style={{ padding: "20px 25px" }}>
                        <div style={{ fontWeight: "800", color: "#1e293b", fontSize: "15px" }}>{f.name}</div>
                        <div style={{ fontSize: "13px", color: "#64748b", marginTop: "2px" }}>{f.email}</div>
                    </td>
                    <td style={{ padding: "20px 25px" }}>
                        <span style={{ 
                            padding: "4px 12px", 
                            borderRadius: "8px", 
                            fontSize: "12px", 
                            fontWeight: "700",
                            background: f.role === 'ADMIN' ? '#fee2e2' : f.role === 'HOD' ? '#fffbeb' : '#f0f9ff',
                            color: f.role === 'ADMIN' ? '#991b1b' : f.role === 'HOD' ? '#92400e' : '#0442ba',
                            border: `1px solid ${f.role === 'ADMIN' ? '#fecaca' : f.role === 'HOD' ? '#fef3c7' : '#e0f2fe'}`
                        }}>
                            {f.role}
                        </span>
                        <div style={{ color: "#475569", fontWeight: "600", fontSize: "13px", marginTop: "8px" }}>{f.department || "No Department"}</div>
                    </td>
                    <td style={{ padding: "20px 25px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                            <div style={{ width: "80px", height: "6px", background: "#f1f5f9", borderRadius: "3px", overflow: "hidden" }}>
                            <div style={{ width: `${f.profileCompletion || 0}%`, height: "100%", background: "#10b981" }} />
                            </div>
                            <span style={{ fontSize: "12px", fontWeight: "800", color: "#475569" }}>{f.profileCompletion || 0}%</span>
                        </div>
                        <div style={{ color: "#6366f1", fontWeight: "800", fontSize: "12px", marginTop: "8px" }}>Research Score: {f.researchScore || 0}</div>
                    </td>
                    <td style={{ padding: "20px 25px", textAlign: "right" }}>
                        <div style={{ display: "flex", gap: "8px", justifyContent: "flex-end" }}>
                            <button 
                                onClick={() => { setSelectedFaculty(f); setShowEditModal(true); }}
                                style={actionBtnStyle("#eff6ff", "#3b82f6")}
                                title="Edit Profile"
                            >
                                <Edit size={16} />
                            </button>
                            <button 
                                onClick={() => { setSelectedFaculty(f); setShowPasswordModal(true); }}
                                style={actionBtnStyle("#fffbeb", "#f59e0b")}
                                title="Security Settings"
                            >
                                <Shield size={16} />
                            </button>
                            <button 
                                onClick={() => handleDelete(f.id)} 
                                style={actionBtnStyle("#fff1f2", "#ef4444")}
                                title="Permanent Delete"
                            >
                                <Trash2 size={16} />
                            </button>
                        </div>
                    </td>
                </tr>
                ))}
                {filtered.length === 0 && (
                    <tr><td colSpan="4" style={{ textAlign: "center", padding: "60px", color: "#94a3b8" }}>
                        <AlertCircle size={40} style={{ margin: "0 auto 15px", opacity: 0.3 }} />
                        <p>No matches found in the registry.</p>
                    </td></tr>
                )}
            </tbody>
            </table>
        </div>
      </div>

      {/* MODALS (Standardized) */}
      {showAddModal && (
        <Modal title="Register New Member" onClose={() => setShowAddModal(false)}>
            <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
                <Input label="Full Name" value={newFaculty.name} onChange={v => setNewFaculty({...newFaculty, name: v})} />
                <Input label="Email Address" value={newFaculty.email} onChange={v => setNewFaculty({...newFaculty, email: v})} />
                <Input label="Temporary Password" type="password" value={newFaculty.password} onChange={v => setNewFaculty({...newFaculty, password: v})} />
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "15px" }}>
                    <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                        <label style={{ fontSize: "12px", fontWeight: "700", color: "#64748b" }}>Privilege Role</label>
                        <select 
                            value={newFaculty.role} 
                            onChange={(e) => setNewFaculty({...newFaculty, role: e.target.value})}
                            style={modalInputStyle}
                        >
                            <option value="FACULTY">Faculty</option>
                            <option value="HOD">HOD</option>
                            <option value="ADMIN">Admin</option>
                        </select>
                    </div>
                     <Input label="Department" value={newFaculty.department} onChange={v => setNewFaculty({...newFaculty, department: v})} />
                </div>
                <button onClick={handleCreate} style={primaryBtnStyle}>Create Account</button>
            </div>
        </Modal>
      )}

      {showEditModal && selectedFaculty && (
        <Modal title="Modify Profile" onClose={() => setShowEditModal(false)}>
            <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
                <Input label="Full Name" value={selectedFaculty.name} onChange={v => setSelectedFaculty({...selectedFaculty, name: v})} />
                <Input label="Department" value={selectedFaculty.department} onChange={v => setSelectedFaculty({...selectedFaculty, department: v})} />
                <Input label="Designation" value={selectedFaculty.designation} onChange={v => setSelectedFaculty({...selectedFaculty, designation: v})} />
                <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                    <label style={{ fontSize: "12px", fontWeight: "700", color: "#64748b" }}>Role</label>
                    <select 
                        value={selectedFaculty.role} 
                        onChange={(e) => setSelectedFaculty({...selectedFaculty, role: e.target.value})}
                        style={modalInputStyle}
                    >
                        <option value="FACULTY">Faculty</option>
                        <option value="HOD">HOD</option>
                        <option value="ADMIN">Admin</option>
                    </select>
                </div>
                <button onClick={handleUpdate} style={primaryBtnStyle}>Sync Changes</button>
            </div>
        </Modal>
      )}

      {showPasswordModal && selectedFaculty && (
        <Modal title="Security Override" onClose={() => setShowPasswordModal(false)}>
            <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
                <p style={{ margin: 0, fontSize: "14px", color: "#64748b" }}>Resetting password for <strong style={{color: "#1e293b"}}>{selectedFaculty.email}</strong></p>
                <Input label="New Administrative Password" type="password" value={newPassword} onChange={setNewPassword} />
                <button onClick={handleResetPassword} style={{...primaryBtnStyle, background: "#f59e0b"}}>Force Password Reset</button>
            </div>
        </Modal>
      )}

      <style>{`
        .table-row-hover:hover { background: #fbfcfe !important; }
      `}</style>
    </div>
  );
}

// ── Shared UI Components ──────────────────────────────────────────────────

const Modal = ({ title, children, onClose }) => (
    <div style={{ position: "fixed", inset: 0, background: "rgba(15, 23, 42, 0.4)", backdropFilter: "blur(4px)", display: "flex", justifyContent: "center", alignItems: "center", zIndex: 2000 }}>
        <div style={{ background: "white", padding: "35px", borderRadius: "28px", width: "100%", maxWidth: "500px", boxShadow: "0 25px 50px -12px rgba(0,0,0,0.25)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "30px" }}>
                <h2 style={{ margin: 0, color: "#1e293b", fontSize: "22px", fontWeight: "800" }}>{title}</h2>
                <button onClick={onClose} style={{ background: "#f1f5f9", border: "none", borderRadius: "50%", width: "32px", height: "32px", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: "#64748b" }}>✕</button>
            </div>
            {children}
        </div>
    </div>
);

const Input = ({ label, value, onChange, type = "text" }) => (
    <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
        <label style={{ fontSize: "12px", fontWeight: "700", color: "#64748b", textTransform: "uppercase", letterSpacing: "0.02em" }}>{label}</label>
        <input 
            type={type}
            value={value || ""} 
            onChange={(e) => onChange(e.target.value)}
            style={modalInputStyle}
        />
    </div>
);

const modalInputStyle = {
    padding: "14px",
    borderRadius: "12px",
    border: "1px solid #e2e8f0",
    fontSize: "15px",
    background: "#f8fafc",
    outline: "none",
    transition: "all 0.2s"
};

const actionBtnStyle = (bg, color) => ({
    padding: "10px",
    color: color,
    background: bg,
    border: "none",
    borderRadius: "10px",
    cursor: "pointer",
    transition: "all 0.15s"
});

const primaryBtnStyle = {
    padding: "16px",
    background: "#3b82f6",
    color: "white",
    border: "none",
    borderRadius: "14px",
    fontWeight: "700",
    fontSize: "16px",
    cursor: "pointer",
    boxShadow: "0 10px 15px -3px rgba(59, 130, 246, 0.2)"
};

export default ManageFaculty;
