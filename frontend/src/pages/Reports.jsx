import React from 'react';
import { Navigate } from 'react-router-dom';
import { useUser } from '../context/UserContext';
import { reportApi } from '../services/api';
import { BarChart3, Download, FileSpreadsheet, Loader2, FileText, PieChart, ShieldCheck } from 'lucide-react';

const Reports = () => {
  const { user, loading } = useUser();

  const downloadPdf = async () => {
    try {
      const response = await reportApi.downloadNaacPdf();
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Institutional_NAAC_Audit_${new Date().getFullYear()}.pdf`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      alert("Failed to synthesize and download dossier. Access denied or server unavailable.");
    }
  };

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "80vh", flexDirection: "column", gap: "20px" }}>
        <Loader2 className="animate-spin" size={40} color="#3b82f6" />
        <p style={{ color: "#64748b", fontWeight: "600" }}>Loading report center...</p>
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;
  
  const role = user.role?.toLowerCase();
  const isAuthorized = role === 'admin' || role === 'hod';

  if (!isAuthorized) return <Navigate to="/dashboard" replace />;

  return (
    <div style={{ maxWidth: "1000px", margin: "0 auto", paddingBottom: "40px" }}>
      <div style={{ marginBottom: "35px" }}>
        <h1 style={{ color: "#1e293b", margin: 0, fontSize: "28px", fontWeight: "800" }}>Institutional Report Center</h1>
        <p style={{ color: "#64748b", marginTop: "8px", fontSize: "16px" }}>Generate and export comprehensive academic and administrative dossiers</p>
      </div>

      <div style={{ 
        background: "white", 
        padding: "60px 40px", 
        borderRadius: "28px", 
        boxShadow: "0 10px 25px -5px rgba(0,0,0,0.05)",
        textAlign: "center",
        border: "1px solid #f1f5f9"
      }}>
        <div style={{ width: "120px", height: "120px", background: "#eff6ff", borderRadius: "30px", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 30px" }}>
            <BarChart3 size={60} color="#3b82f6" style={{ opacity: 0.8 }} />
        </div>
        
        <h2 style={{ color: "#1e293b", margin: "0 0 15px 0", fontSize: "24px", fontWeight: "800" }}>Consolidated Audit Dossier</h2>
        <p style={{ color: "#64748b", maxWidth: "600px", margin: "0 auto 40px", fontSize: "16px", lineHeight: "1.6" }}>
          This core dossier aggregates all department-level academic metrics, faculty profile synchronization status, and research impact scores into a unified NAAC-compliant document.
        </p>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px", maxWidth: "600px", margin: "0 auto" }}>
            <div style={{ background: "#f8fafc", padding: "20px", borderRadius: "20px", border: "1px solid #e2e8f0", textAlign: "left" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "10px", color: "#1e293b", fontWeight: "800", fontSize: "14px" }}>
                    <ShieldCheck size={18} color="#10b981" /> Verified Data
                </div>
                <p style={{ margin: 0, color: "#64748b", fontSize: "12px" }}>All metrics derived from JWT-authenticated submissions.</p>
            </div>
            <div style={{ background: "#f8fafc", padding: "20px", borderRadius: "20px", border: "1px solid #e2e8f0", textAlign: "left" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "10px", color: "#1e293b", fontWeight: "800", fontSize: "14px" }}>
                    <PieChart size={18} color="#8b5cf6" /> Real-time Sync
                </div>
                <p style={{ margin: 0, color: "#64748b", fontSize: "12px" }}>Reports reflect the current state of faculty dossiers.</p>
            </div>
        </div>

        <div style={{ display: "flex", gap: "20px", justifyContent: "center", marginTop: "50px" }}>
          <button style={{
            padding: "16px 35px",
            background: "white",
            color: "#475569",
            border: "2px solid #e2e8f0",
            borderRadius: "16px",
            fontWeight: "800",
            display: "flex",
            alignItems: "center",
            gap: "10px",
            cursor: "pointer",
            fontSize: "15px",
            transition: "all 0.2s"
          }}>
            <FileSpreadsheet size={20} /> Export Excel Matrix
          </button>
          <button 
            onClick={downloadPdf}
            style={{
              padding: "16px 35px",
              background: "#1e293b",
              color: "white",
              border: "none",
              borderRadius: "16px",
              fontWeight: "800",
              display: "flex",
              alignItems: "center",
              gap: "10px",
              cursor: "pointer",
              fontSize: "15px",
              boxShadow: "0 10px 15px -3px rgba(30, 41, 59, 0.2)",
              transition: "all 0.2s"
            }}
          >
            <Download size={20} /> Generate PDF Dossier
          </button>
        </div>

        <div style={{ marginTop: "40px", display: "flex", alignItems: "center", justifyContent: "center", gap: "10px", color: "#94a3b8", fontSize: "13px", fontWeight: "600" }}>
            <FileText size={14} /> Authorized access ONLY for {role?.toUpperCase()} roles.
        </div>
      </div>
    </div>
  );
};

export default Reports;
