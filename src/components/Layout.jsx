import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth, useTheme } from '../context/AppContext.jsx';
import {
  LayoutDashboard, FileText, ClipboardList, Briefcase, Layers, BarChart2,
  CheckSquare, TrendingUp, CreditCard, ShieldCheck, GitPullRequest, RefreshCw,
  PackageCheck, Shield, MessageCircle, Archive, PieChart, Users, Building,
  Truck, Bell, Settings, Sun, Moon, Menu, X, LogOut, ChevronRight
} from 'lucide-react';

const NAV = [
  { group: 'Main', items: [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  ]},
  { group: 'Work Flow', items: [
    { to: '/enquiry', label: 'Enquiry', icon: FileText },
    { to: '/proposal', label: 'Proposal / Quotation', icon: ClipboardList },
    { to: '/workorder', label: 'Work Order', icon: Briefcase },
    { to: '/scope', label: 'Scope & Deliverables', icon: Layers },
    { to: '/boq', label: 'BOQ / Milestone', icon: BarChart2 },
    { to: '/task', label: 'Task Management', icon: CheckSquare },
    { to: '/progress', label: 'Progress Tracking', icon: TrendingUp },
  ]},
  { group: 'Finance & Quality', items: [
    { to: '/payment', label: 'Payment Tracking', icon: CreditCard },
    { to: '/qc', label: 'Quality Check', icon: ShieldCheck },
    { to: '/approval', label: 'Approval Workflow', icon: GitPullRequest },
    { to: '/scopechange', label: 'Scope Change', icon: RefreshCw },
  ]},
  { group: 'Closure', items: [
    { to: '/handover', label: 'Handover', icon: PackageCheck },
    { to: '/warranty', label: 'Warranty / Support', icon: Shield },
    { to: '/complaint', label: 'Complaints', icon: MessageCircle },
    { to: '/closure', label: 'Closure', icon: Archive },
    { to: '/reports', label: 'Reports / MIS', icon: PieChart },
  ]},
  { group: 'Masters', items: [
    { to: '/users', label: 'User Roles', icon: Users },
    { to: '/clients', label: 'Client Master', icon: Building },
    { to: '/vendors', label: 'Vendor Master', icon: Truck },
    { to: '/notifications', label: 'Notifications', icon: Bell },
    { to: '/settings', label: 'Settings', icon: Settings },
  ]},
];

export const Sidebar = () => {
  const { sidebarOpen, toggleSidebar } = useTheme();
  const { user } = useAuth();

  return (
    <>
      {/* Mobile backdrop */}
      {sidebarOpen && <div className="sidebar-backdrop" onClick={toggleSidebar} />}
      <aside className={`sidebar ${sidebarOpen ? 'open' : 'collapsed'}`}>
        <div className="sidebar-logo">
          <div className="logo-icon">UW</div>
          <div>
            <div className="logo-text">UWOM</div>
            <div className="logo-sub">Work Order Management</div>
          </div>
        </div>
        <nav className="sidebar-nav">
          {NAV.map(group => (
            <div key={group.group} className="nav-group">
              <div className="nav-group-label">{group.group}</div>
              {group.items.map(item => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
                  end={item.to === '/'}
                  onClick={() => window.innerWidth < 768 && toggleSidebar()}
                >
                  <item.icon size={16} className="nav-icon" />
                  {item.label}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>
        {user && (
          <div style={{ padding: '12px 16px', borderTop: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'linear-gradient(135deg,var(--primary),var(--secondary))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: '#fff', flexShrink: 0 }}>{user.avatar}</div>
            <div style={{ flex: 1, overflow: 'hidden' }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user.name}</div>
              <div style={{ fontSize: 10, color: 'var(--text3)' }}>{user.role}</div>
            </div>
          </div>
        )}
      </aside>
    </>
  );
};

export const Topbar = () => {
  const { toggleTheme, theme, toggleSidebar, notifications } = useTheme();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [showNotif, setShowNotif] = useState(false);
  const unread = notifications.filter(n => !n.read).length;

  return (
    <header className="topbar">
      <button className="btn-icon" onClick={toggleSidebar} style={{ flexShrink: 0 }}><Menu size={20} /></button>
      <div style={{ flex: 1 }} />
      <button className="btn-icon" onClick={toggleTheme}>
        {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
      </button>
      <div style={{ position: 'relative' }}>
        <button className="btn-icon" onClick={() => setShowNotif(s => !s)} style={{ position: 'relative' }}>
          <Bell size={18} />
          {unread > 0 && <span style={{ position:'absolute',top:2,right:2,width:8,height:8,borderRadius:'50%',background:'var(--danger)',border:'2px solid var(--bg2)' }} />}
        </button>
        {showNotif && (
          <div style={{ position:'absolute',top:'100%',right:0,width:300,background:'var(--card)',border:'1px solid var(--border)',borderRadius:'var(--radius)',boxShadow:'var(--shadow)',zIndex:200,marginTop:8 }}>
            <div style={{ padding:'12px 16px',borderBottom:'1px solid var(--border)',fontWeight:700,fontSize:13 }}>Notifications</div>
            {notifications.slice(0,5).map(n => (
              <div key={n.id} style={{ padding:'10px 16px',borderBottom:'1px solid var(--border)',opacity:n.read?0.6:1,fontSize:12,cursor:'pointer' }} onClick={() => navigate('/notifications')}>
                <span style={{ marginRight:6 }}>{n.type==='warning'?'⚠️':n.type==='success'?'✅':'ℹ️'}</span>{n.message}
              </div>
            ))}
            <div style={{ padding:'10px 16px',textAlign:'center' }}><button className="btn btn-outline btn-sm" onClick={() => { navigate('/notifications'); setShowNotif(false); }}>View All</button></div>
          </div>
        )}
      </div>
      <div style={{ display:'flex',alignItems:'center',gap:8 }}>
        <div style={{ width:32,height:32,borderRadius:'50%',background:'linear-gradient(135deg,var(--primary),var(--secondary))',display:'flex',alignItems:'center',justifyContent:'center',fontSize:12,fontWeight:700,color:'#fff' }}>{user?.avatar}</div>
        <div className="topbar-user-info" style={{ display:'flex',flexDirection:'column' }}>
          <span style={{ fontSize:13,fontWeight:600 }}>{user?.name}</span>
          <span style={{ fontSize:10,color:'var(--text3)' }}>{user?.role}</span>
        </div>
      </div>
      <button className="btn-icon danger" onClick={logout} title="Logout"><LogOut size={16} /></button>
    </header>
  );
};
