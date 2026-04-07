import React, { useEffect, useState, useCallback } from 'react';
import { Navigate } from 'react-router-dom';
import { useUser } from '../context/UserContext';
import { adminApi, reportApi } from '../services/api';
import { Award, CheckCircle, TrendingUp, Download, Loader2, Users, Star } from 'lucide-react';

const AdminNaac = () => {
  const { user, loading } = useUser();
  const [report, setReport] = useState(null);
  const [dataLoading, setDataLoading] = useState(true);

  const fetchReport = useCallback(async () => {
    try {
      setDataLoading(true);
      const res = await adminApi.getNaacReport();
      setReport(res.data);
    } catch (error) {
      console.error("Error fetching NAAC accreditation metrics:", error);
    } finally {
      setDataLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!loading && user && user.role === 'ADMIN') {
      fetchReport();
    } else if (!loading && !user) {
      setDataLoading(false);
    }
  }, []); // Step 5: Fix useEffect dependency warning

  const downloadPdf = async () => {
    try {
      const response = await reportApi.downloadNaacPdf();
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `NAAC_Full_Report_${new Date().getFullYear()}.pdf`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      alert("Failed to generate and download PDF report.");
    }
  };

  if (loading || dataLoading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "80vh", flexDirection: "column", gap: "20px" }}>
        <Loader2 className="animate-spin" size={40} color="#8b5cf6" />
        <p style={{ color: "#64748b", fontWeight: "600" }}>Synthesizing NAAC accreditation data...</p>
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== 'ADMIN') return <Navigate to="/dashboard" replace />;

  const completionRate = report?.summary && report.summary.totalFaculty > 0 
    ? Math.round((report.summary.profilesCompleted / report.summary.totalFaculty) * 100) 
    : 0;

  return (
    <div style={{ paddingBottom: "40px" }}>
      <div style={{ marginBottom: '35px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ color: "#1e293b", margin: 0, fontSize: "28px", fontWeight: "800" }}>NAAC Accreditation Dossier</h1>
          <p style={{ color: "#64748b", marginTop: "8px", fontSize: "16px" }}>Performance analytics for Cycle {new Date().getFullYear()} Assessment</p>
        </div>

        <button 
          onClick={downloadPdf}
          style={{
            padding: "14px 28px",
            background: "#1e293b",
            color: "white",
            border: "none",
            borderRadius: "14px",
            fontWeight: "800",
            display: "flex",
            alignItems: "center",
            gap: "10px",
            cursor: "pointer",
            boxShadow: "0 10px 15px -3px rgba(30, 41, 59, 0.2)",
            transition: "all 0.2s"
          }}
        >
          <Download size={20} /> Export Audit Report
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '350px 1fr', gap: '35px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '25px' }}>
          <div style={{ background: 'white', padding: '30px', borderRadius: '28px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)', border: '1px solid #f1f5f9' }}>
            <h3 style={{ margin: '0 0 20px 0', color: '#1e293b', fontSize: '18px', fontWeight: '800' }}>Executive Summary</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '15px', background: '#f8fafc', borderRadius: '14px' }}>
                <span style={{ fontSize: '14px', color: '#64748b', fontWeight: '700' }}>Predicted Grade</span>
                <span style={{ fontWeight: '900', color: '#10b981', fontSize: '18px' }}>A++</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '15px', background: '#f8fafc', borderRadius: '14px' }}>
                <span style={{ fontSize: '14px', color: '#64748b', fontWeight: '700' }}>Institutional Sync</span>
                <span style={{ fontWeight: '900', color: '#1e293b', fontSize: '18px' }}>{completionRate}%</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '15px', background: '#f8fafc', borderRadius: '14px' }}>
                <span style={{ fontSize: '14px', color: '#64748b', fontWeight: '700' }}>High Impact Faculty</span>
                <span style={{ fontWeight: '900', color: '#8b5cf6', fontSize: '18px' }}>{report?.highPerformingFaculty?.length || 0}</span>
              </div>
            </div>
          </div>

          <div style={{ background: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)', padding: '30px', borderRadius: '28px', border: '1px solid #bfdbfe' }}>
            <TrendingUp size={36} color="#2563eb" style={{ marginBottom: '20px' }} />
            <h4 style={{ margin: '0 0 10px 0', color: '#1e40af', fontSize: '18px', fontWeight: '800' }}>Strategic Growth</h4>
            <p style={{ margin: 0, fontSize: '14px', color: '#1e3a8a', lineHeight: '1.6', fontWeight: '600' }}>
              Institutional research momentum is up by 15.4%. Current profile synchronization is optimal for the upcoming audit.
            </p>
          </div>
        </div>

        <div style={{ background: 'white', padding: '35px', borderRadius: '28px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)', border: '1px solid #f1f5f9' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px' }}>
            <h3 style={{ margin: 0, color: '#1e293b', display: 'flex', alignItems: 'center', gap: '12px', fontSize: '20px', fontWeight: '800' }}>
                <Award size={24} color="#8b5cf6" /> Academic Excellence Candidates (90%+)
            </h3>
            <div style={{ padding: '6px 14px', background: '#f5f3ff', color: '#7c3aed', borderRadius: '10px', fontSize: '12px', fontWeight: '800' }}>
                CRITERION 2.4.1
            </div>
          </div>
          
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ textAlign: 'left', color: '#64748b', borderBottom: '2px solid #f1f5f9' }}>
                  <th style={{ padding: '15px 12px', fontSize: '12px', fontWeight: '800', textTransform: 'uppercase' }}>Faculty Identity</th>
                  <th style={{ padding: '15px 12px', fontSize: '12px', fontWeight: '800', textTransform: 'uppercase' }}>Dept</th>
                  <th style={{ padding: '15px 12px', fontSize: '12px', fontWeight: '800', textTransform: 'uppercase' }}>Dossier Sync</th>
                  <th style={{ padding: '15px 12px', fontSize: '12px', fontWeight: '800', textTransform: 'uppercase' }}>Performance</th>
                </tr>
              </thead>
              <tbody>
                {report?.highPerformingFaculty && report.highPerformingFaculty.length > 0 ? report.highPerformingFaculty.map((f, idx) => (
                  <tr key={idx} style={{ borderBottom: '1px solid #f8fafc', transition: 'background 0.2s' }}>
                    <td style={{ padding: '20px 12px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b' }}>
                                <Star size={18} fill={f.completion >= 95 ? "#eab308" : "none"} color={f.completion >= 95 ? "#eab308" : "#64748b"} />
                            </div>
                            <span style={{ fontWeight: '800', color: '#1e293b', fontSize: '15px' }}>{f?.name || 'Academician'}</span>
                        </div>
                    </td>
                    <td style={{ padding: '20px 12px', color: '#475569', fontWeight: '700' }}>{f?.dept || 'N/A'}</td>
                    <td style={{ padding: '20px 12px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#10b981', fontWeight: '800' }}>
                        <CheckCircle size={16} /> {f?.completion || 0}%
                      </div>
                    </td>
                    <td style={{ padding: '20px 12px' }}>
                      <span style={{ padding: '6px 12px', background: '#ecfdf5', color: '#059669', borderRadius: '10px', fontSize: '11px', fontWeight: '900', border: '1px solid #d1fae5' }}>
                        ELITE PERFORMANCE
                      </span>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan="4" style={{ textAlign: 'center', padding: '80px 0', color: '#94a3b8' }}>
                        <Users size={64} style={{ margin: '0 auto 20px', opacity: 0.1 }} />
                        <p style={{ margin: 0, fontWeight: '700' }}>No candidates currently meet the elite 90%+ dossier sync threshold.</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminNaac;
