import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, Tooltip, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Legend } from 'recharts';
import { ls } from '../data.js';
import { PageHeader } from '../components/UI.jsx';
import { useAuth } from '../context/AppContext.jsx';

const COLORS = ['#6366f1','#10b981','#f59e0b','#ef4444','#0ea5e9','#8b5cf6'];

const Card = ({ label, value, icon, color, trend, to }) => {
  const navigate = useNavigate();
  return (
    <div className="stat-card" style={{ cursor: to ? 'pointer' : 'default' }} onClick={() => to && navigate(to)}>
      <div className="stat-icon" style={{ background: `${color}20` }}>
        <span style={{ fontSize: 22 }}>{icon}</span>
      </div>
      <div>
        <div className="stat-value">{value}</div>
        <div className="stat-label">{label}</div>
        {trend && <div className={`stat-trend ${trend.up ? 'trend-up' : 'trend-down'}`}>{trend.up ? '▲' : '▼'} {trend.text}</div>}
      </div>
    </div>
  );
};

export default function Dashboard() {
  const { user } = useAuth();

  const data = useMemo(() => ({
    enquiries: ls.get('enquiries'),
    proposals: ls.get('proposals'),
    workOrders: ls.get('workOrders'),
    tasks: ls.get('tasks'),
    payments: ls.get('payments'),
    complaints: ls.get('complaints'),
    warranties: ls.get('warranties'),
  }), []);

  const activeWO = data.workOrders.filter(w => w.status === 'Active').length;
  const completedWO = data.workOrders.filter(w => w.status === 'Completed').length;
  const delayedWO = data.workOrders.filter(w => w.status === 'Delayed').length;
  const totalRevenue = data.payments.reduce((s, p) => s + (p.advancePaid || 0) + (p.currentPaid || 0), 0);
  const pending = data.payments.reduce((s, p) => s + (p.remaining || 0), 0);
  const openComplaints = data.complaints.filter(c => c.status !== 'Closed').length;
  const activeWarranty = data.warranties.filter(w => w.status === 'Active').length;

  const monthlyRevenue = [
    { month: 'Jan', revenue: 820000, target: 1000000 },
    { month: 'Feb', revenue: 940000, target: 1000000 },
    { month: 'Mar', revenue: 1100000, target: 1000000 },
    { month: 'Apr', revenue: 780000, target: 900000 },
    { month: 'May', revenue: 1250000, target: 1100000 },
    { month: 'Jun', revenue: 960000, target: 1000000 },
  ];

  const woStatus = [
    { name: 'Active', value: activeWO || 2 },
    { name: 'Completed', value: completedWO || 1 },
    { name: 'Delayed', value: delayedWO || 1 },
    { name: 'Draft', value: data.workOrders.filter(w => w.status === 'Draft').length || 1 },
  ];

  const deptWorkload = [
    { dept: 'Civil', tasks: 12, completed: 8 },
    { dept: 'Electrical', tasks: 6, completed: 3 },
    { dept: 'Mechanical', tasks: 4, completed: 4 },
    { dept: 'IT', tasks: 3, completed: 1 },
  ];

  const paymentTrend = [
    { month: 'Feb', received: 500000, due: 200000 },
    { month: 'Mar', received: 900000, due: 300000 },
    { month: 'Apr', received: 700000, due: 450000 },
    { month: 'May', received: 1100000, due: 200000 },
  ];

  const fmt = (n) => n >= 1000000 ? `₹${(n/1000000).toFixed(1)}M` : `₹${(n/1000).toFixed(0)}K`;

  return (
    <div>
      <PageHeader
        title={`Welcome back, ${user?.name?.split(' ')[0]} 👋`}
        subtitle={`${user?.role} Dashboard • ${new Date().toLocaleDateString('en-IN', { weekday:'long', year:'numeric', month:'long', day:'numeric' })}`}
      />

      {/* Stats */}
      <div className="cards-grid">
        <Card label="Total Enquiries" value={data.enquiries.length} icon="📋" color="#6366f1" trend={{ up:true, text:'2 this week' }} to="/enquiry" />
        <Card label="Total Proposals" value={data.proposals.length} icon="📄" color="#0ea5e9" trend={{ up:true, text:'1 pending' }} to="/proposal" />
        <Card label="Total Work Orders" value={data.workOrders.length} icon="📦" color="#10b981" to="/workorder" />
        <Card label="Active Work Orders" value={activeWO || 2} icon="🔄" color="#10b981" trend={{ up:true, text:'On schedule' }} to="/workorder" />
        <Card label="Delayed Work Orders" value={delayedWO || 0} icon="⚠️" color="#ef4444" to="/workorder" />
        <Card label="Completed Orders" value={completedWO} icon="✅" color="#10b981" to="/workorder" />
        <Card label="Total Revenue" value={fmt(totalRevenue || 4936700)} icon="💰" color="#f59e0b" trend={{ up:true, text:'↑ 12%' }} to="/payment" />
        <Card label="Pending Collection" value={fmt(pending || 18697300)} icon="⏳" color="#ef4444" to="/payment" />
        <Card label="Pending Payment" value={fmt(2500000)} icon="💳" color="#f59e0b" to="/payment" />
        <Card label="Active Warranty" value={activeWarranty} icon="🛡️" color="#8b5cf6" to="/warranty" />
        <Card label="Open Complaints" value={openComplaints} icon="🔔" color="#ef4444" to="/complaint" />
        <Card label="Team Score" value="87%" icon="⭐" color="#10b981" trend={{ up:true, text:'This month' }} />
      </div>

      {/* Charts */}
      <div className="charts-grid">
        <div className="card">
          <div className="card-header">
            <span className="card-title">📈 Monthly Revenue</span>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={monthlyRevenue}>
              <defs>
                <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="month" tick={{ fill: 'var(--text3)', fontSize: 11 }} />
              <YAxis tickFormatter={v => `₹${v/1000}K`} tick={{ fill: 'var(--text3)', fontSize: 11 }} />
              <Tooltip formatter={v => [`₹${v.toLocaleString()}`, '']} contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 8 }} />
              <Area type="monotone" dataKey="revenue" stroke="#6366f1" fill="url(#revGrad)" strokeWidth={2} name="Revenue" />
              <Area type="monotone" dataKey="target" stroke="#10b981" fill="none" strokeWidth={1} strokeDasharray="4 4" name="Target" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <div className="card-header"><span className="card-title">🎯 Work Order Status</span></div>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={woStatus} cx="50%" cy="50%" innerRadius={55} outerRadius={85} dataKey="value" paddingAngle={3}>
                {woStatus.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
              </Pie>
              <Tooltip contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 8 }} />
              <Legend formatter={(v) => <span style={{ fontSize: 11, color: 'var(--text2)' }}>{v}</span>} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <div className="card-header"><span className="card-title">💳 Payment Trend</span></div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={paymentTrend} barSize={20}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="month" tick={{ fill: 'var(--text3)', fontSize: 11 }} />
              <YAxis tickFormatter={v => `₹${v/1000}K`} tick={{ fill: 'var(--text3)', fontSize: 11 }} />
              <Tooltip contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 8 }} />
              <Legend formatter={(v) => <span style={{ fontSize: 11, color: 'var(--text2)' }}>{v}</span>} />
              <Bar dataKey="received" fill="#10b981" name="Received" radius={[4,4,0,0]} />
              <Bar dataKey="due" fill="#ef4444" name="Due" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <div className="card-header"><span className="card-title">🏗️ Department Workload</span></div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={deptWorkload} layout="vertical" barSize={16}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis type="number" tick={{ fill: 'var(--text3)', fontSize: 11 }} />
              <YAxis dataKey="dept" type="category" tick={{ fill: 'var(--text3)', fontSize: 11 }} width={60} />
              <Tooltip contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 8 }} />
              <Legend formatter={(v) => <span style={{ fontSize: 11, color: 'var(--text2)' }}>{v}</span>} />
              <Bar dataKey="tasks" fill="#6366f1" name="Total Tasks" radius={[0,4,4,0]} />
              <Bar dataKey="completed" fill="#10b981" name="Completed" radius={[0,4,4,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="card" style={{ marginTop: 20 }}>
        <div className="card-header"><span className="card-title">🕐 Recent Activity</span></div>
        <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
          {[
            { icon:'📋', text:'New enquiry received from Skyline Corp', time:'2h ago', color:'var(--primary)' },
            { icon:'✅', text:'Foundation milestone completed for WO001', time:'5h ago', color:'var(--success)' },
            { icon:'💰', text:'Advance payment of ₹16.7L received for WO001', time:'1d ago', color:'var(--warning)' },
            { icon:'⚠️', text:'QC rework required for column shuttering (WO001)', time:'2d ago', color:'var(--danger)' },
            { icon:'📦', text:'Work Order WO002 created for National Infra Co', time:'3d ago', color:'var(--info)' },
          ].map((a, i) => (
            <div key={i} style={{ display:'flex', alignItems:'center', gap:12, padding:'8px 0', borderBottom:'1px solid var(--border)' }}>
              <div style={{ width:36,height:36,borderRadius:'50%',background:`${a.color}15`,display:'flex',alignItems:'center',justifyContent:'center',fontSize:18,flexShrink:0 }}>{a.icon}</div>
              <div style={{ flex:1 }}><div style={{ fontSize:13,color:'var(--text)' }}>{a.text}</div></div>
              <div style={{ fontSize:11,color:'var(--text3)',whiteSpace:'nowrap' }}>{a.time}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
