import React, { useEffect, useState, useCallback } from 'react';
import { Navigate } from 'react-router-dom';
import { useUser } from '../context/UserContext';
import { adminApi } from '../services/api';
import { Activity, Clock, Filter, Trash2, Loader2, ShieldCheck, Database, User as UserIcon, AlertCircle } from 'lucide-react';

const AdminLogs = () => {
  const { user, loading } = useUser();
  const [logs, setLogs] = useState([]);
  const [dataLoading, setDataLoading] = useState(true);

  const fetchLogs = useCallback(async () => {
    try {
      setDataLoading(true);
      const res = await adminApi.getLogs();
      setLogs(Array.isArray(res.data) ? res.data : []);
    } catch (error) {
      console.error("Error fetching system audit logs:", error);
      setLogs([]);
    } finally {
      setDataLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!loading && user && user.role === 'ADMIN') {
      fetchLogs();
    } else if (!loading && !user) {
      setDataLoading(false);
    }
  }, []); // Step 5: Fix useEffect dependency warning

  if (loading || dataLoading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "80vh", flexDirection: "column", gap: "20px" }}>
        <Loader2 className="animate-spin" size={40} color="#1e3a8a" />
        <p style={{ color: "#64748b", fontWeight: "600" }}>Securing audit trails...</p>
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== 'ADMIN') return <Navigate to="/dashboard" replace />;

  const getLogTypeInfo = (type) => {
      switch(type?.toLowerCase()) {
          case 'success': return { color: '#059669', bg: '#ecfdf5', icon: <ShieldCheck size={16} /> };
          case 'warning': return { color: '#d97706', bg: '#fffbeb', icon: <AlertCircle size={16} /> };
          case 'error': return { color: '#b91c1c', bg: '#fff1f2', icon: <Activity size={16} /> };
          default: return { color: '#1e40af', bg: '#eff6ff', icon: <Database size={16} /> };
      }
  };

  return (
    <div style={{ paddingBottom: "40px" }}>
      <div style={{ marginBottom: '35px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ color: "#1e293b", margin: 0, fontSize: "28px", fontWeight: "800" }}>System Audit Logs</h1>
          <p style={{ color: "#64748b", marginTop: "8px", fontSize: "16px" }}>Comprehensive tracking of administrative and system events</p>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button style={{
            padding: "12px 20px",
            background: "white",
            color: "#64748b",
            border: "1px solid #e2e8f0",
            borderRadius: "12px",
            fontWeight: "700",
            display: "flex",
            alignItems: "center",
            gap: "8px",
            cursor: "pointer",
            boxShadow: "0 1px 2px rgba(0,0,0,0.05)"
          }}>
            <Filter size={18} /> Filter Chronology
          </button>
          <button style={{
            padding: "12px 20px",
            background: "#fff1f2",
            color: "#e11d48",
            border: "1px solid #ffe4e6",
            borderRadius: "12px",
            fontWeight: "700",
            display: "flex",
            alignItems: "center",
            gap: "8px",
            cursor: "pointer"
          }}>
            <Trash2 size={18} /> Purge Logs
          </button>
        </div>
      </div>

      <div style={{ background: 'white', borderRadius: '24px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', border: '1px solid #f1f5f9', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#f8fafc', textAlign: 'left' }}>
              <th style={{ padding: '20px 25px', color: '#64748b', fontSize: '12px', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Origin / Identity</th>
              <th style={{ padding: '20px 25px', color: '#64748b', fontSize: '12px', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Operation Event</th>
              <th style={{ padding: '20px 25px', color: '#64748b', fontSize: '12px', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Time of Record</th>
              <th style={{ padding: '20px 25px', color: '#64748b', fontSize: '12px', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Status / Severity</th>
            </tr>
          </thead>
          <tbody>
            {logs.length > 0 ? logs.map(log => {
              const info = getLogTypeInfo(log.type);
              return (
                <tr key={log.id} style={{ borderBottom: '1px solid #f8fafc', transition: 'background 0.2s' }}>
                  <td style={{ padding: '18px 25px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <UserIcon size={16} color="#64748b" />
                        </div>
                        <div style={{ fontWeight: '700', color: '#1e293b' }}>{log.user || "SYSTEM_DAEMON"}</div>
                    </div>
                  </td>
                  <td style={{ padding: '18px 25px', color: '#334155', fontWeight: '600', fontSize: '14px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      {log.event}
                    </div>
                  </td>
                  <td style={{ padding: '18px 25px', color: '#64748b', fontSize: '13px', fontWeight: '600' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Clock size={14} /> {log.time || "N/A"}
                    </div>
                  </td>
                  <td style={{ padding: '18px 25px' }}>
                    <span style={{ 
                      padding: '5px 12px', 
                      borderRadius: '10px', 
                      fontSize: '11px', 
                      fontWeight: '800',
                      background: info.bg,
                      color: info.color,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      border: `1px solid ${info.color}20`
                    }}>
                      {info.icon} {log.type?.toUpperCase() || "INFO"}
                    </span>
                  </td>
                </tr>
              );
            }) : (
                <tr>
                    <td colSpan="4" style={{ padding: '100px 0', textAlign: 'center', color: '#94a3b8' }}>
                        <Database size={64} style={{ margin: '0 auto 20px', opacity: 0.1 }} />
                        <p style={{ margin: 0, fontWeight: '600' }}>No administrative audit events recorded for current session.</p>
                    </td>
                </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminLogs;
