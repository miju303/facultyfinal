import React, { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { useUser } from "../context/UserContext";
import { hodApi, activityApi, assignmentApi } from "../services/api";
import { 
  Users, 
  CheckCircle, 
  XCircle, 
  Percent, 
  Mail, 
  FileText,
  Loader2
} from "lucide-react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
} from 'chart.js';
import { Pie } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

function HodDashboard() {
  const { user, loading } = useUser();
  const [stats, setStats] = useState({ totalFaculty: 0, completed: 0, pending: 0, averageCompletion: 0 });
  const [faculties, setFaculties] = useState([]);
  const [activities, setActivities] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [dataLoading, setDataLoading] = useState(true);
  const [deadlineHours, setDeadlineHours] = useState({});

  const role = user?.role?.toLowerCase() || '';
  const dept = user?.department || "Department";

  useEffect(() => {
    if (!loading && user && role === 'hod') {
      const fetchData = async () => {
        try {
          setDataLoading(true);
          const [statsRes, listRes, actRes] = await Promise.all([
            hodApi.getDashboard(),
            api.get("/faculty/all"),
            activityApi.getAllActivities()
          ]);
          
          const statsData = statsRes.data || {};
          setStats({
            totalFaculty: statsData.totalFaculty || 0,
            completed: statsData.completed || 0,
            pending: statsData.pending || 0,
            averageCompletion: statsData.averageCompletion || 0
          });
          const facultyList = Array.isArray(listRes.data) ? listRes.data : [];
          setFaculties(facultyList);
          setActivities(Array.isArray(actRes.data) ? actRes.data : []);
          
          // Fetch assignments for each faculty (could be optimized on backend)
          const allAssignments = [];
          for (const f of facultyList) {
            try {
              const aRes = await assignmentApi.getFacultyAssignments(f.id);
              if (Array.isArray(aRes.data)) {
                allAssignments.push(...aRes.data);
              }
            } catch (e) {
              console.error(`Error fetching assignments for faculty ${f.id}:`, e);
            }
          }
          setAssignments(allAssignments);
        } catch (error) {
          console.error("Error fetching HOD dashboard data:", error);
        } finally {
          setDataLoading(false);
        }
      };
      fetchData();
    } else if (!loading && !user) {
      setDataLoading(false);
    }
  }, []); // Step 5: Fix useEffect dependency warning

  const sendReminder = async (id) => {
    try {
      await hodApi.sendReminder(id, "Please update your profile. It's below the required completion level.");
      alert("Reminder sent successfully! ✅");
    } catch (error) {
      alert("Failed to send reminder. ❌");
    }
  };

  const handleSetDeadline = async (facultyId) => {
    const hours = deadlineHours[facultyId];
    if (!hours || hours <= 0) {
      alert("Please enter valid hours");
      return;
    }
    try {
      await hodApi.setDeadline({ facultyId, hours: parseInt(hours) });
      alert("Deadline set successfully! 🕒");
      setDeadlineHours(prev => ({ ...prev, [facultyId]: "" }));
    } catch (error) {
      console.error("Error setting deadline:", error);
      alert("Failed to set deadline.");
    }
  };

  if (loading || dataLoading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "80vh", flexDirection: "column", gap: "20px" }}>
        <Loader2 className="animate-spin" size={40} color="#3b82f6" />
        <p style={{ color: "#64748b", fontWeight: "600" }}>Loading HOD analytics...</p>
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;
  if (role !== 'hod') return <Navigate to="/dashboard" replace />;

  const chartData = {
    labels: ['Completed', 'Pending'],
    datasets: [
      {
        data: [stats?.completed || 0, stats?.pending || 0],
        backgroundColor: ['#10b981', '#ef4444'],
        borderWidth: 0,
      },
    ],
  };

  return (
    <div style={{ paddingBottom: "40px" }}>
      <div style={{ marginBottom: "35px", display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
        <div>
          <h1 style={{ color: "#1e293b", margin: 0, fontSize: "28px", fontWeight: "800" }}>HOD Dashboard</h1>
          <p style={{ color: "#64748b", marginTop: "8px", fontSize: "16px" }}>
            Monitoring <span style={{ color: "#3b82f6", fontWeight: "700" }}>{dept}</span> Department
          </p>
        </div>
        <div style={{ display: "flex", gap: "12px" }}>
          <a href="http://localhost:8080/api/reports/download/pdf" download style={{ padding: "10px 18px", background: "#ef4444", color: "white", textDecoration: "none", borderRadius: "10px", fontSize: "14px", fontWeight: "700", display: "flex", alignItems: "center", gap: "8px" }}>
            <FileText size={18} /> PDF Report
          </a>
          <a href="http://localhost:8080/api/reports/download/excel" download style={{ padding: "10px 18px", background: "#10b981", color: "white", textDecoration: "none", borderRadius: "10px", fontSize: "14px", fontWeight: "700", display: "flex", alignItems: "center", gap: "8px" }}>
            <FileText size={18} /> Excel Report
          </a>
        </div>
      </div>

      {/* STAT CARDS */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
        gap: "24px",
        marginBottom: "35px"
      }}>
        <div style={{ background: "white", padding: "24px", borderRadius: "20px", boxShadow: "0 4px 6px -1px rgba(0,0,0,0.05)", border: "1px solid #f1f5f9" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "15px" }}>
            <span style={{ color: "#64748b", fontSize: "14px", fontWeight: "600" }}>TOTAL FACULTY</span>
            <div style={{ padding: "8px", background: "#f5f3ff", borderRadius: "10px" }}><Users color="#8b5cf6" size={20} /></div>
          </div>
          <div style={{ fontSize: "32px", fontWeight: "800", color: "#1e293b" }}>{stats?.totalFaculty || 0}</div>
        </div>

        <div style={{ background: "white", padding: "24px", borderRadius: "20px", boxShadow: "0 4px 6px -1px rgba(0,0,0,0.05)", border: "1px solid #f1f5f9" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "15px" }}>
            <span style={{ color: "#64748b", fontSize: "14px", fontWeight: "600" }}>PROFILES COMPLETED</span>
            <div style={{ padding: "8px", background: "#ecfdf5", borderRadius: "10px" }}><CheckCircle color="#10b981" size={20} /></div>
          </div>
          <div style={{ fontSize: "32px", fontWeight: "800", color: "#1e293b" }}>{stats?.completed || 0}</div>
        </div>

        <div style={{ background: "white", padding: "24px", borderRadius: "20px", boxShadow: "0 4px 6px -1px rgba(0,0,0,0.05)", border: "1px solid #f1f5f9" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "15px" }}>
            <span style={{ color: "#64748b", fontSize: "14px", fontWeight: "600" }}>PROFILES PENDING</span>
            <div style={{ padding: "8px", background: "#fff1f2", borderRadius: "10px" }}><XCircle color="#ef4444" size={20} /></div>
          </div>
          <div style={{ fontSize: "32px", fontWeight: "800", color: "#1e293b" }}>{stats?.pending || 0}</div>
        </div>

        <div style={{ background: "white", padding: "24px", borderRadius: "20px", boxShadow: "0 4px 6px -1px rgba(0,0,0,0.05)", border: "1px solid #f1f5f9" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "15px" }}>
            <span style={{ color: "#64748b", fontSize: "14px", fontWeight: "600" }}>AVG. COMPLETION</span>
            <div style={{ padding: "8px", background: "#eff6ff", borderRadius: "10px" }}><Percent color="#3b82f6" size={20} /></div>
          </div>
          <div style={{ fontSize: "32px", fontWeight: "800", color: "#1e293b" }}>{Math.round(stats?.averageCompletion || 0)}%</div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.5fr 1fr", gap: "30px", marginBottom: "30px" }}>
        {/* FACULTY TABLE */}
        <div style={{ background: "white", padding: "30px", borderRadius: "24px", boxShadow: "0 4px 12px rgba(0,0,0,0.05)" }}>
          <h3 style={{ margin: "0 0 25px 0", color: "#1e293b", fontSize: "18px", fontWeight: "700" }}>Faculty Status Overview</h3>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "14px" }}>
              <thead>
                <tr style={{ textAlign: "left", borderBottom: "1px solid #f1f5f9" }}>
                  <th style={{ padding: "12px 15px", color: "#64748b", fontWeight: "600" }}>Faculty Name</th>
                  <th style={{ padding: "12px 15px", color: "#64748b", fontWeight: "600" }}>Department</th>
                  <th style={{ padding: "12px 15px", color: "#64748b", fontWeight: "600" }}>Designation</th>
                  <th style={{ padding: "12px 15px", color: "#64748b", fontWeight: "600" }}>Email</th>
                  <th style={{ padding: "12px 15px", color: "#64748b", fontWeight: "600" }}>Completion</th>
                  <th style={{ padding: "12px 15px", color: "#64748b", fontWeight: "600" }}>Deadline Status</th>
                  <th style={{ padding: "12px 15px", color: "#64748b", fontWeight: "600" }}>Set Deadline (Strict 1h)</th>
                  <th style={{ padding: "12px 15px", color: "#64748b", fontWeight: "600", textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {faculties.length > 0 ? faculties.map((f) => (
                  <tr key={f?.id} style={{ borderBottom: "1px solid #f8fafc" }}>
                    <td style={{ padding: "15px" }}>
                      <div style={{ fontWeight: "700", color: "#1e293b" }}>{f?.name}</div>
                    </td>
                    <td style={{ padding: "15px" }}>{f?.department}</td>
                    <td style={{ padding: "15px" }}>{f?.designation}</td>
                    <td style={{ padding: "15px" }}>{f?.email}</td>
                    <td style={{ padding: "15px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                        <div style={{ width: "80px", height: "6px", background: "#f1f5f9", borderRadius: "3px", overflow: "hidden" }}>
                          <div style={{ 
                            width: `${f?.profileCompletion || 0}%`, 
                            height: "100%", 
                            background: (f?.profileCompletion || 0) >= 80 ? "#10b981" : (f?.profileCompletion || 0) >= 40 ? "#f59e0b" : "#ef4444"
                          }} />
                        </div>
                        <span style={{ fontSize: "12px", fontWeight: "700", color: "#475569" }}>{f?.profileCompletion || 0}%</span>
                      </div>
                    </td>
                    <td style={{ padding: "15px" }}>
                      {(() => {
                        if (f?.profileCompletion === 100) return <span style={{ padding: "4px 10px", background: "#ecfdf5", color: "#10b981", borderRadius: "8px", fontSize: "11px", fontWeight: "800" }}>COMPLETED</span>;
                        if (f?.profileDeadline) {
                          const isOverdue = new Date(f.profileDeadline) < new Date();
                          return isOverdue ? 
                            <span style={{ padding: "4px 10px", background: "#fff1f2", color: "#ef4444", borderRadius: "8px", fontSize: "11px", fontWeight: "800" }}>OVERDUE</span> :
                            <span style={{ padding: "4px 10px", background: "#eff6ff", color: "#3b82f6", borderRadius: "8px", fontSize: "11px", fontWeight: "800" }}>PENDING</span>;
                        }
                        return <span style={{ color: "#94a3b8", fontSize: "11px" }}>No Deadline</span>;
                      })()}
                    </td>
                    <td style={{ padding: "15px" }}>
                      <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                        <input 
                          type="number" 
                          placeholder="Hrs" 
                          value={deadlineHours[f?.id] || ""}
                          onChange={(e) => setDeadlineHours({...deadlineHours, [f?.id]: e.target.value})}
                          style={{ width: "60px", padding: "6px", borderRadius: "8px", border: "1px solid #e2e8f0", outline: "none", fontSize: "13px" }}
                        />
                        <button 
                          onClick={() => f?.id && handleSetDeadline(f.id)}
                          style={{ padding: "6px 12px", background: "#3b82f6", color: "white", borderRadius: "8px", border: "none", cursor: "pointer", fontSize: "12px", fontWeight: "700" }}
                        >
                          Set
                        </button>
                      </div>
                    </td>
                    <td style={{ padding: "15px", textAlign: "right" }}>
                      <div style={{ display: "flex", gap: "8px", justifyContent: "flex-end" }}>
                        <button 
                          onClick={() => f?.id && sendReminder(f.id)}
                          style={{ padding: "8px", color: "#f59e0b", background: "#fffbeb", border: "1px solid #fef3c7", borderRadius: "8px", cursor: "pointer" }} 
                          title="Send Reminder"
                        >
                          <Mail size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan="3" style={{ textAlign: "center", padding: "40px", color: "#94a3b8" }}>No faculty data available</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
          {/* ANALYTICS PIE */}
          <div style={{ background: "white", padding: "30px", borderRadius: "24px", boxShadow: "0 4px 12px rgba(0,0,0,0.05)", textAlign: "center" }}>
            <h3 style={{ margin: "0 0 20px 0", color: "#1e293b", fontSize: "18px", fontWeight: "700" }}>Completion Distribution</h3>
            <div style={{ width: "200px", height: "200px", margin: "0 auto" }}>
              <Pie 
                data={chartData} 
                options={{ 
                  maintainAspectRatio: false,
                  plugins: { legend: { position: 'bottom', labels: { boxWidth: 12, padding: 20 } } }
                }} 
              />
            </div>
          </div>
          
          {/* TOP RESEARCHERS */}
          <div style={{ background: "white", padding: "25px", borderRadius: "24px", boxShadow: "0 4px 12px rgba(0,0,0,0.05)", border: "1px solid #f1f5f9" }}>
            <h3 style={{ margin: "0 0 20px 0", color: "#1e293b", fontSize: "16px", fontWeight: "700" }}>Top Researchers</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              {faculties.length > 0 ? [...faculties].sort((a,b) => (b?.researchScore || 0) - (a?.researchScore || 0)).slice(0, 3).map((f, i) => (
                <div key={f?.id} style={{ display: "flex", alignItems: "center", gap: "15px", padding: "12px", background: "#f8fafc", borderRadius: "12px" }}>
                  <div style={{ width: "28px", height: "28px", borderRadius: "50%", background: i === 0 ? "#3b82f6" : "#cbd5e1", color: "white", display: "flex", justifyContent: "center", alignItems: "center", fontSize: "14px", fontWeight: "800" }}>{i+1}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: "14px", fontWeight: "700", color: "#1e293b" }}>{f?.name}</div>
                    <div style={{ fontSize: "12px", color: "#64748b" }}>Score: {f?.researchScore || 0}</div>
                  </div>
                </div>
              )) : <p style={{ fontSize: "12px", color: "#94a3b8", textAlign: "center" }}>No data available</p>}
            </div>
          </div>
        </div>
      </div>

      {/* ADDITIONAL STATS */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "30px" }}>
        <div style={{ background: "white", padding: "30px", borderRadius: "24px", boxShadow: "0 4px 12px rgba(0,0,0,0.05)" }}>
          <h3 style={{ margin: "0 0 25px 0", color: "#1e293b", fontSize: "18px", fontWeight: "700" }}>Departmental Activity</h3>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "15px" }}>
            <div style={{ padding: "20px", background: "#f0f9ff", borderRadius: "16px", border: "1px solid #e0f2fe" }}>
                <div style={{ color: "#0369a1", fontWeight: "800", fontSize: "24px" }}>{activities.reduce((acc, curr) => acc + (curr?.fdp || 0), 0)}</div>
                <div style={{ color: "#0369a1", fontSize: "12px", fontWeight: "600", textTransform: "uppercase" }}>Total FDPs</div>
            </div>
            <div style={{ padding: "20px", background: "#f0fdf4", borderRadius: "16px", border: "1px solid #dcfce7" }}>
                <div style={{ color: "#15803d", fontWeight: "800", fontSize: "24px" }}>{activities.reduce((acc, curr) => acc + (curr?.workshop || 0), 0)}</div>
                <div style={{ color: "#15803d", fontSize: "12px", fontWeight: "600", textTransform: "uppercase" }}>Workshops</div>
            </div>
            <div style={{ padding: "20px", background: "#fdf2f8", borderRadius: "16px", border: "1px solid #fce7f3" }}>
                <div style={{ color: "#be185d", fontWeight: "800", fontSize: "24px" }}>{activities.reduce((acc, curr) => acc + (curr?.paper || 0), 0)}</div>
                <div style={{ color: "#be185d", fontSize: "12px", fontWeight: "600", textTransform: "uppercase" }}>Research Papers</div>
            </div>
            <div style={{ padding: "20px", background: "#fffbeb", borderRadius: "16px", border: "1px solid #fef3c7" }}>
                <div style={{ color: "#a16207", fontWeight: "800", fontSize: "24px" }}>{activities.reduce((acc, curr) => acc + (curr?.eventConduct || 0), 0)}</div>
                <div style={{ color: "#a16207", fontSize: "12px", fontWeight: "600", textTransform: "uppercase" }}>Events Conducted</div>
            </div>
          </div>
        </div>

        <div style={{ background: "white", padding: "30px", borderRadius: "24px", boxShadow: "0 4px 12px rgba(0,0,0,0.05)" }}>
          <h3 style={{ margin: "0 0 25px 0", color: "#1e293b", fontSize: "18px", fontWeight: "700" }}>Assignment Status</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
             {[
               { label: 'Total Assigned', count: assignments.length, color: '#3b82f6', bg: '#eff6ff' },
               { label: 'Completed', count: assignments.filter(a => a?.status === 'COMPLETED').length, color: '#10b981', bg: '#ecfdf5' },
               { label: 'Pending', count: assignments.filter(a => a?.status === 'PENDING').length, color: '#f59e0b', bg: '#fffbeb' },
               { label: 'Overdue', count: assignments.filter(a => {
                    const subDate = a?.submissionDate ? new Date(a.submissionDate) : null;
                    return a?.status !== 'COMPLETED' && subDate && subDate < new Date();
                  }).length, color: '#ef4444', bg: '#fff1f2' }
             ].map((item, i) => (
                <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px 20px", background: item.bg, borderRadius: "12px" }}>
                  <span style={{ fontSize: "14px", fontWeight: "600", color: item.color }}>{item.label}</span>
                  <span style={{ fontWeight: "800", color: item.color, fontSize: "18px" }}>{item.count}</span>
                </div>
             ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default HodDashboard;
