import React, { useState, useEffect, useCallback } from 'react';
import { Navigate } from 'react-router-dom';
import { useUser } from '../context/UserContext';
import { calendarApi, assignmentApi } from '../services/api';
import { ChevronLeft, ChevronRight, Plus, Calendar as CalendarIcon, Loader2 } from 'lucide-react';

const Calendar = () => {
    const { user, loading } = useUser();
    const [events, setEvents] = useState([]);
    const [assignments, setAssignments] = useState([]);
    const [currentDate, setCurrentDate] = useState(new Date());
    const [showAddModal, setShowAddModal] = useState(false);
    const [dataLoading, setDataLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    
    const [newEvent, setNewEvent] = useState({
        title: '',
        eventDate: '',
        eventType: 'Event',
        description: '',
        reminderDaysBefore: 1
    });

    const userRole = user?.role?.toLowerCase();

    const fetchData = useCallback(async () => {
        try {
            setDataLoading(true);
            const [eRes, aRes] = await Promise.all([
                calendarApi.getEvents(),
                userRole === 'faculty' ? assignmentApi.getMyAssignments() : Promise.resolve({ data: [] })
            ]);
            setEvents(Array.isArray(eRes.data) ? eRes.data : []);
            setAssignments(Array.isArray(aRes.data) ? aRes.data : []);
        } catch (error) {
            console.error("Error fetching institutional calendar data:", error);
        } finally {
            setDataLoading(false);
        }
    }, [userRole]);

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
                <p style={{ color: "#64748b", fontWeight: "600" }}>Synchronizing institutional schedule...</p>
            </div>
        );
    }

    if (!user) return <Navigate to="/login" replace />;

    const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const handlePrevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
    const handleNextMonth = () => setCurrentDate(new Date(year, month + 1, 1));
    const handleToday = () => setCurrentDate(new Date());

    const handleAddEvent = async (e) => {
        e.preventDefault();
        try {
            setIsSaving(true);
            await calendarApi.createEvent(newEvent);
            setShowAddModal(false);
            fetchData();
            setNewEvent({ title: '', eventDate: '', eventType: 'Event', description: '', reminderDaysBefore: 1 });
            alert("Institutional event added successfully! ✅");
        } catch (error) {
            alert("Failed to synchronize new event.");
        } finally {
            setIsSaving(false);
        }
    };

    const numDays = new Date(year, month + 1, 0).getDate();
    const firstDay = new Date(year, month, 1).getDay();

    const getEventColor = (type) => {
        switch(type?.toLowerCase()) {
            case 'exam': return { bg: '#fee2e2', color: '#dc2626', border: '#fecaca' };
            case 'meeting': return { bg: '#eff6ff', color: '#2563eb', border: '#dbeafe' };
            case 'event': return { bg: '#ecfdf5', color: '#10b981', border: '#d1fae5' };
            case 'assignment': return { bg: '#fffbeb', color: '#d97706', border: '#fef3c7' };
            default: return { bg: '#f8fafc', color: '#64748b', border: '#e2e8f0' };
        }
    };

    return (
        <div style={{ paddingBottom: "40px" }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '35px' }}>
                <div>
                    <h1 style={{ color: "#1e293b", margin: 0, fontSize: "28px", fontWeight: "800" }}>Institutional Calendar</h1>
                    <p style={{ color: "#64748b", marginTop: "8px", fontSize: "16px" }}>Track summits, examinations, and departmental milestones</p>
                </div>
                <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                    <div style={{ display: 'flex', background: 'white', padding: '6px', borderRadius: '14px', border: '1px solid #e2e8f0', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}>
                        <button onClick={handlePrevMonth} style={iconBtnStyle}><ChevronLeft size={18}/></button>
                        <button onClick={handleToday} style={{ ...navBtnStyle, margin: '0 4px' }}>Today</button>
                        <button onClick={handleNextMonth} style={iconBtnStyle}><ChevronRight size={18}/></button>
                    </div>
                    {(userRole === 'admin' || userRole === 'hod') && (
                        <button onClick={() => setShowAddModal(true)} style={primaryBtnStyle}>
                            <Plus size={20}/> Schedule Event
                        </button>
                    )}
                </div>
            </div>

            <div style={{ background: 'white', padding: '35px', borderRadius: '28px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', border: '1px solid #f1f5f9' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '30px' }}>
                    <div style={{ padding: '10px', background: '#eff6ff', borderRadius: '12px', color: '#3b82f6' }}>
                        <CalendarIcon size={24} />
                    </div>
                    <h2 style={{ margin: 0, color: '#1e293b', fontSize: '22px', fontWeight: '800' }}>
                        {monthNames[month]} {year}
                    </h2>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '10px', marginBottom: '15px' }}>
                    {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
                        <div key={d} style={{ textAlign: 'center', fontWeight: '800', color: '#94a3b8', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{d}</div>
                    ))}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '10px' }}>
                    {[...Array(firstDay)].map((_, i) => <div key={`empty-${i}`} style={{ height: '120px', background: '#f8fafc', borderRadius: '16px', opacity: 0.3 }}></div>)}
                    {[...Array(numDays)].map((_, i) => {
                        const d = i + 1;
                        const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
                        const dayEvents = events.filter(e => e.eventDate === dateStr);
                        const dayAssignments = assignments.filter(a => a.submissionDate === dateStr);
                        const isToday = new Date().toDateString() === new Date(year, month, d).toDateString();

                        return (
                            <div key={d} style={{ 
                                height: '120px', 
                                padding: '12px', 
                                background: isToday ? '#eff6ff' : 'white', 
                                borderRadius: '16px', 
                                border: isToday ? '2px solid #3b82f6' : '1px solid #f1f5f9',
                                boxShadow: isToday ? '0 10px 15px -3px rgba(59, 130, 246, 0.1)' : 'none',
                                transition: 'all 0.2s',
                                overflowY: 'auto'
                            }}>
                                <span style={{ fontWeight: '900', fontSize: '15px', color: isToday ? '#1d4ed8' : '#1e293b' }}>{d}</span>
                                <div style={{ marginTop: '8px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                    {dayEvents.map(e => {
                                        const c = getEventColor(e.eventType);
                                        return (
                                            <div key={e.id} style={{ 
                                                fontSize: '10px', 
                                                padding: '4px 8px', 
                                                borderRadius: '6px',
                                                background: c.bg,
                                                color: c.color,
                                                fontWeight: '800',
                                                border: `1px solid ${c.border}`,
                                                whiteSpace: 'nowrap',
                                                overflow: 'hidden',
                                                textOverflow: 'ellipsis'
                                            }} title={`${e.eventType}: ${e.title}`}>
                                                {e.title}
                                            </div>
                                        );
                                    })}
                                    {dayAssignments.map(a => {
                                        const c = getEventColor('assignment');
                                        return (
                                            <div key={a.id} style={{ 
                                                fontSize: '10px', 
                                                padding: '4px 8px', 
                                                borderRadius: '6px',
                                                background: c.bg,
                                                color: c.color,
                                                fontWeight: '800',
                                                border: `1px solid ${c.border}`,
                                                whiteSpace: 'nowrap',
                                                overflow: 'hidden',
                                                textOverflow: 'ellipsis'
                                            }} title={`Assignment: ${a.title}`}>
                                                {a.title}
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {showAddModal && (
                <div style={modalOverlayStyle}>
                    <div style={modalStyle}>
                         <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "30px" }}>
                            <h2 style={{ margin: 0, color: "#1e293b", fontSize: "22px", fontWeight: "800" }}>Schedule Institutional Event</h2>
                            <button onClick={() => setShowAddModal(false)} style={{ background: "#f1f5f9", border: "none", borderRadius: "50%", width: "32px", height: "32px", cursor: "pointer", color: "#64748b" }}>✕</button>
                        </div>
                        <form onSubmit={handleAddEvent} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                            <div style={inputGroupStyle}>
                                <label style={labelStyle}>Objective / Title</label>
                                <input placeholder="e.g. SEM V Main Examination" type="text" required value={newEvent.title} onChange={e => setNewEvent({...newEvent, title: e.target.value})} style={inputStyle} />
                            </div>
                            <div style={inputGroupStyle}>
                                <label style={labelStyle}>Designated Date</label>
                                <input type="date" required value={newEvent.eventDate} onChange={e => setNewEvent({...newEvent, eventDate: e.target.value})} style={inputStyle} />
                            </div>
                            <div style={inputGroupStyle}>
                                <label style={labelStyle}>Category Classification</label>
                                <select value={newEvent.eventType} onChange={e => setNewEvent({...newEvent, eventType: e.target.value})} style={inputStyle}>
                                    <option value="Event">General Event (Green)</option>
                                    <option value="Exam">Critical Examination (Red)</option>
                                    <option value="Meeting">Administrative Summit (Blue)</option>
                                </select>
                            </div>
                            <div style={inputGroupStyle}>
                                <label style={labelStyle}>Dispatch Notification (Days Prior)</label>
                                <input type="number" min="0" value={newEvent.reminderDaysBefore} onChange={e => setNewEvent({...newEvent, reminderDaysBefore: parseInt(e.target.value) || 0})} style={inputStyle} />
                            </div>
                            <button type="submit" disabled={isSaving} style={primaryBtnSmallStyle}>
                                {isSaving ? <Loader2 className="animate-spin" size={20} /> : <Plus size={20} />}
                                {isSaving ? "TRANSMITTING..." : "OFFICIATE EVENT"}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

const navBtnStyle = { padding: '8px 16px', background: 'transparent', border: 'none', borderRadius: '10px', fontWeight: '700', fontSize: '13px', color: '#475569', cursor: 'pointer' };
const iconBtnStyle = { padding: '8px', background: 'transparent', border: 'none', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#475569', cursor: 'pointer' };
const primaryBtnStyle = { padding: "14px 28px", background: "#3b82f6", color: "white", border: "none", borderRadius: "14px", fontWeight: "800", display: "flex", alignItems: "center", gap: "10px", cursor: "pointer", boxShadow: "0 10px 15px -3px rgba(59, 130, 246, 0.3)", transition: "all 0.2s" };
const primaryBtnSmallStyle = { width: '100%', padding: "16px", background: "#3b82f6", color: "white", border: "none", borderRadius: "14px", fontWeight: "800", display: "flex", alignItems: "center", justifyContent: "center", gap: "10px", cursor: "pointer", marginTop: "10px" };
const modalOverlayStyle = { position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.4)', backdropFilter: 'blur(4px)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 2000 };
const modalStyle = { background: 'white', padding: '40px', borderRadius: '28px', width: '100%', maxWidth: '450px', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)' };
const inputGroupStyle = { display: 'flex', flexDirection: 'column', gap: '8px' };
const labelStyle = { fontSize: "12px", fontWeight: "800", color: "#64748b", textTransform: "uppercase", letterSpacing: "0.02em" };
const inputStyle = { padding: "14px", borderRadius: "12px", border: "1px solid #e2e8f0", fontSize: "15px", background: "#f8fafc", outline: "none" };

export default Calendar;
