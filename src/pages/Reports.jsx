import React, { useState } from 'react';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { PageHeader, ExportBtn, PrintBtn, FilterSelect } from '../components/UI.jsx';
import { ls } from '../data.js';

const COLORS = ['#6366f1','#10b981','#f59e0b','#ef4444','#0ea5e9','#8b5cf6'];

export default function Reports() {
  const [period, setPeriod] = useState('Monthly');
  const enquiries = ls.get('enquiries');
  const proposals = ls.get('proposals');
  const wos = ls.get('workOrders');
  const tasks = ls.get('tasks');
  const payments = ls.get('payments');
  const complaints = ls.get('complaints');
  const scopes = ls.get('scopes');

  const woStatusData = [
    { name: 'Active', value: wos.filter(w=>w.status==='Active').length || 2 },
    { name: 'Completed', value: wos.filter(w=>w.status==='Completed').length || 1 },
    { name: 'Delayed', value: wos.filter(w=>w.status==='Delayed').length || 0 },
    { name: 'Draft', value: wos.filter(w=>w.status==='Draft').length || 1 },
    { name: 'On Hold', value: wos.filter(w=>w.status==='On Hold').length || 0 },
  ].filter(d=>d.value>0);

  const monthlyData = [
    { month:'Jan', enquiries:3, proposals:2, workOrders:1, revenue:820000 },
    { month:'Feb', enquiries:5, proposals:3, workOrders:2, revenue:1100000 },
    { month:'Mar', enquiries:4, proposals:4, workOrders:3, revenue:950000 },
    { month:'Apr', enquiries:6, proposals:3, workOrders:2, revenue:1250000 },
    { month:'May', enquiries:enquiries.length, proposals:proposals.length, workOrders:wos.length, revenue:1400000 },
  ];

  const vendorPerf = [
    { vendor:'TechBuild', score:88, tasks:12, completed:10 },
    { vendor:'PowerGrid', score:75, tasks:6, completed:4 },
    { vendor:'AquaSystems', score:92, tasks:4, completed:4 },
    { vendor:'SafetyFirst', score:80, tasks:3, completed:3 },
  ];

  const totalRevenue = payments.reduce((s,p)=>s+(Number(p.advancePaid)||0)+(Number(p.currentPaid)||0),0);
  const pendingCollection = payments.reduce((s,p)=>s+(Number(p.remaining)||0),0);

  const kpis = [
    { label:'Total Revenue', value:`₹${(totalRevenue/1000000).toFixed(2)}M`, color:'var(--success)', icon:'💰' },
    { label:'Pending Collection', value:`₹${(pendingCollection/1000000).toFixed(2)}M`, color:'var(--danger)', icon:'⏳' },
    { label:'WO Completion Rate', value:`${wos.length?Math.round(wos.filter(w=>w.status==='Completed').length/wos.length*100):0}%`, color:'var(--primary)', icon:'📊' },
    { label:'Avg Progress', value:`${wos.length?Math.round(wos.reduce((s,w)=>s+(w.progress||0),0)/wos.length):0}%`, color:'var(--warning)', icon:'📈' },
    { label:'Open Complaints', value:complaints.filter(c=>c.status==='Open').length, color:'var(--danger)', icon:'⚠️' },
    { label:'Tasks Completed', value:`${tasks.length?Math.round(tasks.filter(t=>t.status==='Completed').length/tasks.length*100):0}%`, color:'var(--success)', icon:'✅' },
  ];

  return (
    <div>
      <PageHeader title="📊 Reports / MIS" subtitle="Management Information System — Complete analytics" actions={
        <><ExportBtn /><PrintBtn /><FilterSelect value={period} onChange={setPeriod} options={['Daily','Weekly','Monthly','Quarterly','Yearly']} placeholder="Period" /></>
      } />

      {/* KPI Row */}
      <div className="cards-grid" style={{ gridTemplateColumns: 'repeat(auto-fill,minmax(180px,1fr))', marginBottom: 24 }}>
        {kpis.map(k => (
          <div key={k.label} className="stat-card">
            <div className="stat-icon" style={{ background: `${k.color}20` }}><span style={{ fontSize: 22 }}>{k.icon}</span></div>
            <div>
              <div className="stat-value" style={{ color: k.color }}>{k.value}</div>
              <div className="stat-label">{k.label}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="charts-grid">
        <div className="card">
          <div className="card-header"><span className="card-title">📋 Monthly Flow (Enquiry → WO)</span></div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={monthlyData} barSize={16}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="month" tick={{ fill: 'var(--text3)', fontSize: 11 }} />
              <YAxis tick={{ fill: 'var(--text3)', fontSize: 11 }} />
              <Tooltip contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 8 }} />
              <Legend formatter={v => <span style={{ fontSize: 11, color: 'var(--text2)' }}>{v}</span>} />
              <Bar dataKey="enquiries" fill="#6366f1" name="Enquiries" radius={[4,4,0,0]} />
              <Bar dataKey="proposals" fill="#0ea5e9" name="Proposals" radius={[4,4,0,0]} />
              <Bar dataKey="workOrders" fill="#10b981" name="Work Orders" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <div className="card-header"><span className="card-title">🎯 Work Order Status Distribution</span></div>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={woStatusData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} dataKey="value" paddingAngle={3}>
                {woStatusData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
              </Pie>
              <Tooltip contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 8 }} />
              <Legend formatter={v => <span style={{ fontSize: 11, color: 'var(--text2)' }}>{v}</span>} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <div className="card-header"><span className="card-title">💰 Revenue Trend</span></div>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="month" tick={{ fill: 'var(--text3)', fontSize: 11 }} />
              <YAxis tickFormatter={v => `₹${v/1000}K`} tick={{ fill: 'var(--text3)', fontSize: 11 }} />
              <Tooltip formatter={v => [`₹${v.toLocaleString()}`, 'Revenue']} contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 8 }} />
              <Line type="monotone" dataKey="revenue" stroke="#10b981" strokeWidth={2} dot={{ fill: '#10b981', r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <div className="card-header"><span className="card-title">⭐ Vendor Performance</span></div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={vendorPerf} layout="vertical" barSize={14}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis type="number" domain={[0,100]} tick={{ fill: 'var(--text3)', fontSize: 11 }} />
              <YAxis dataKey="vendor" type="category" tick={{ fill: 'var(--text3)', fontSize: 11 }} width={70} />
              <Tooltip contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 8 }} />
              <Bar dataKey="score" fill="#6366f1" name="Score %" radius={[0,4,4,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Detailed Tables */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))', gap: 20, marginTop: 20 }}>
        <div className="card">
          <div className="card-header"><span className="card-title">🚨 Delayed Work Report</span></div>
          {wos.filter(w=>w.status==='Delayed'||w.status==='Active').slice(0,4).map(w=>(
            <div key={w.id} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'8px 0', borderBottom:'1px solid var(--border)' }}>
              <div>
                <div style={{ fontSize:13, fontWeight:600 }}>{w.projectName}</div>
                <div style={{ fontSize:11, color:'var(--text3)' }}>{w.id} • {w.clientName}</div>
              </div>
              <div style={{ textAlign:'right' }}>
                <div style={{ fontSize:14, fontWeight:700, color:'var(--primary)' }}>{w.progress||0}%</div>
                <div style={{ fontSize:11, color:w.status==='Delayed'?'var(--danger)':'var(--warning)' }}>{w.status}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="card">
          <div className="card-header"><span className="card-title">💳 Payment Summary</span></div>
          {payments.map(p=>(
            <div key={p.id} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'8px 0', borderBottom:'1px solid var(--border)' }}>
              <div>
                <div style={{ fontSize:13, fontWeight:600 }}>{p.woId}</div>
                <div style={{ fontSize:11, color:'var(--text3)' }}>{p.invoiceNo || 'No Invoice'}</div>
              </div>
              <div style={{ textAlign:'right' }}>
                <div style={{ fontSize:13, fontWeight:600, color:'var(--success)' }}>₹{((p.advancePaid||0)+(p.currentPaid||0)).toLocaleString()} received</div>
                <div style={{ fontSize:11, color:'var(--danger)' }}>₹{(p.remaining||0).toLocaleString()} pending</div>
              </div>
            </div>
          ))}
          {payments.length===0 && <p style={{ color:'var(--text3)', textAlign:'center', padding:20, fontSize:13 }}>No payment data</p>}
        </div>
      </div>

      {/* Audit Log Summary */}
      <div className="card" style={{ marginTop: 20 }}>
        <div className="card-header"><span className="card-title">📋 Complete Audit Log</span></div>
        <div className="table-wrap">
          <table className="audit-table">
            <thead><tr><th>#</th><th>Module</th><th>Record ID</th><th>Field</th><th>Previous</th><th>New Value</th><th>Updated By</th><th>Date & Time</th></tr></thead>
            <tbody>
              {ls.get('auditLogs').slice(-20).reverse().map((l,i)=>(
                <tr key={l.id}>
                  <td>{i+1}</td><td>{l.module}</td><td style={{ fontFamily:'monospace',fontSize:11 }}>{l.recordId}</td>
                  <td>{l.field}</td>
                  <td style={{ color:'var(--danger)',fontSize:11 }}>{l.prev||'—'}</td>
                  <td style={{ color:'var(--success)',fontSize:11 }}>{l.next}</td>
                  <td>{l.updatedBy}</td>
                  <td style={{ fontSize:11 }}>{new Date(l.updatedAt).toLocaleString()}</td>
                </tr>
              ))}
              {ls.get('auditLogs').length===0 && <tr><td colSpan={8} style={{ textAlign:'center',padding:20,color:'var(--text3)' }}>No audit records yet</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
