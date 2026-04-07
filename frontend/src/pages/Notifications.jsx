import React, { useEffect, useState, useCallback } from 'react';
import { Navigate } from 'react-router-dom';
import { useUser } from '../context/UserContext';
import { notificationApi } from '../services/api';
import { Bell, Info, AlertTriangle, CheckCircle, MailOpen, Loader2 } from 'lucide-react';

const Notifications = () => {
  const { user, loading } = useUser();
  const [notifications, setNotifications] = useState([]);
  const [dataLoading, setDataLoading] = useState(true);

  const fetchNotifications = useCallback(async () => {
    try {
      setDataLoading(true);
      const response = await notificationApi.getNotifications();
      setNotifications(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error("Error fetching notifications:", error);
      setNotifications([]);
    } finally {
      setDataLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!loading && user) {
      fetchNotifications();
    }
  }, [fetchNotifications, loading, user]);

  if (loading || dataLoading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "60vh", flexDirection: "column", gap: "20px" }}>
        <Loader2 className="animate-spin" size={40} color="#3b82f6" />
        <p style={{ color: "#64748b", fontWeight: "600" }}>Loading notifications...</p>
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;

  const markAllRead = async () => {
    try {
      await notificationApi.markAllRead();
      fetchNotifications();
    } catch (error) {
      console.error("Error marking all as read:", error);
    }
  };

  const markRead = async (id) => {
    try {
      await notificationApi.markRead(id);
      fetchNotifications();
    } catch (error) {
      console.error("Error marking as read:", error);
    }
  };

  const getIcon = (type) => {
    switch(type) {
      case 'REMINDER': return <AlertTriangle size={18} color="#f59e0b" />;
      case 'ACHIEVEMENT': return <CheckCircle size={18} color="#22c55e" />;
      default: return <Info size={18} color="#3b82f6" />;
    }
  };

  return (
    <div style={{ maxWidth: "800px", margin: "0 auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "30px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div style={{ padding: "10px", background: "#eff6ff", borderRadius: "12px" }}>
            <Bell color="#3b82f6" size={24} />
          </div>
          <h1 style={{ color: "#1e293b", margin: 0, fontSize: "24px" }}>Notifications</h1>
        </div>
        
        {notifications.some(n => !n.read) && (
          <button 
            onClick={markAllRead}
            style={{ 
              padding: "10px 18px", 
              background: "#3b82f6", 
              border: "none", 
              borderRadius: "10px", 
              color: "white", 
              fontSize: "14px", 
              fontWeight: "600",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "8px",
              boxShadow: "0 4px 6px -1px rgba(59, 130, 246, 0.2)"
            }}
          >
            <MailOpen size={16} /> Mark all as read
          </button>
        )}
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
        {notifications.length > 0 ? notifications.map(n => (
          <div key={n.id} 
            onClick={() => !n.read && markRead(n.id)}
            style={{
              background: n.read ? "white" : "#f0f9ff",
              padding: "20px",
              borderRadius: "16px",
              boxShadow: n.read ? "0 2px 4px rgba(0,0,0,0.02)" : "0 4px 12px rgba(59,130,246,0.08)",
              display: "flex",
              gap: "20px",
              alignItems: "flex-start",
              border: n.read ? "1px solid #e2e8f0" : "1px solid #bfdbfe",
              cursor: n.read ? "default" : "pointer",
              transition: "all 0.2s ease",
              position: "relative"
            }}
          >
            {!n.read && (
              <div style={{
                position: "absolute",
                top: "20px",
                right: "20px",
                width: "8px",
                height: "8px",
                borderRadius: "50%",
                background: "#3b82f6"
              }} />
            )}
            
            <div style={{
              padding: "12px",
              background: n.read ? "#f8fafc" : "white",
              borderRadius: "12px",
              boxShadow: n.read ? "none" : "0 2px 4px rgba(0,0,0,0.05)"
            }}>
              {getIcon(n.type)}
            </div>
            
            <div style={{ flex: 1 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "4px" }}>
                <h3 style={{ 
                  margin: 0, 
                  fontSize: "16px", 
                  color: n.read ? "#475569" : "#1e293b", 
                  fontWeight: n.read ? "600" : "700" 
                }}>
                  {n.title || (n.type === 'REMINDER' ? 'Important Reminder' : n.type === 'ACHIEVEMENT' ? 'System Milestone' : 'System Notification')}
                </h3>
              </div>
              <p style={{ margin: "0 0 10px 0", color: "#64748b", fontSize: "14px", lineHeight: "1.5" }}>
                {n.message}
              </p>
              <div style={{ fontSize: "12px", color: "#94a3b8", display: "flex", alignItems: "center", gap: "5px" }}>
                 {new Date(n.timestamp).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}
              </div>
            </div>
          </div>
        )) : (
          <div style={{ 
            textAlign: "center", 
            padding: "80px 40px", 
            background: "white", 
            borderRadius: "24px", 
            border: "2px dashed #e2e8f0" 
          }}>
            <div style={{ 
              width: "80px", 
              height: "80px", 
              background: "#f8fafc", 
              borderRadius: "50%", 
              display: "flex", 
              alignItems: "center", 
              justifyContent: "center", 
              margin: "0 auto 20px" 
            }}>
              <Bell size={40} style={{ color: "#cbd5e1" }} />
            </div>
            <h3 style={{ color: "#1e293b", margin: "0 0 10px 0" }}>No notifications</h3>
            <p style={{ color: "#94a3b8", margin: 0 }}>You're all caught up! No recent notifications to show.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Notifications;
